import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import {
  assessImpact,
  buildArticleId,
  classifyCategory,
  type NewsArticle,
  type NewsFeedResult,
} from "@/lib/news-intelligence";

interface GdeltArticle {
  url?: string;
  title?: string;
  seendate?: string;
  domain?: string;
  sourcecountry?: string;
  language?: string;
  socialimage?: string;
  excerpt?: string;
}

interface GdeltResponse {
  articles?: GdeltArticle[];
}

interface GdeltQueryDiagnostic {
  query: string;
  ok: boolean;
  status?: number;
  articleCount?: number;
  error?: string;
  durationMs: number;
}

export interface NewsFeedResultWithDiagnostics extends NewsFeedResult {
  diagnostics?: GdeltQueryDiagnostic[];
  retryAfterAt?: string;
  provider?: "GDELT DOC 2.0";
}

const GDELT_ENDPOINT = "https://api.gdeltproject.org/api/v2/doc/doc";
const MAX_RECORDS = 30;
const REQUEST_TIMEOUT_MS = 12000;
export const REFRESH_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes - protects GDELT and Vercel serverless instances via cookie
export const RETRY_AFTER_429_MS = 15 * 60 * 1000; // when GDELT rate-limits, wait longer

// ONE combined query to reduce GDELT request count/rate-limit risk.
const GDELT_QUERY =
  '(Mexico OR "Nuevo Laredo" OR "Laredo Texas" OR "San Luis Potosi" OR Irapuato) ' +
  '(automotive OR "auto parts" OR "vehicle manufacturing" OR USMCA OR tariff OR customs OR "Highway 57" OR "cargo theft" OR "factory shutdown" OR strike OR flood OR hurricane OR earthquake) ' +
  "sourcelang:english";

let lastGoodResult: NewsFeedResultWithDiagnostics | null = null;

function parseGdeltDate(seendate?: string): string {
  if (!seendate) return new Date().toISOString();
  const m = seendate.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  if (!m) return new Date().toISOString();
  const [, y, mo, d, h, mi, s] = m;
  const iso = `${y}-${mo}-${d}T${h}:${mi}:${s}Z`;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function cleanText(value: string | undefined, max = 220): string {
  if (!value) return "";
  const cleaned = value.replace(/\s+/g, " ").trim();
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max - 1).trimEnd()}…`;
}

function toArticle(raw: GdeltArticle): NewsArticle | null {
  const title = cleanText(raw.title, 180);
  const url = raw.url?.trim();
  if (!title || !url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  } catch {
    return null;
  }

  const source = cleanText(raw.domain, 80) || "Unknown source";
  const publishedAt = parseGdeltDate(raw.seendate);
  const snippet = cleanText(raw.excerpt, 240);
  const category = classifyCategory(title, snippet);
  const { impact, explanation, relevance } = assessImpact(title, snippet);
  const summary = snippet || "No summary provided by the source feed. Open the original article for full context.";

  return {
    id: buildArticleId(url, title),
    title,
    url,
    source,
    publishedAt,
    summary,
    category,
    impact,
    impactExplanation: explanation,
    relevance,
  };
}

function formatProviderError(status: number, body: string): string {
  const detail = cleanText(body, 180);
  if (status === 429) {
    return `GDELT DOC 2.0 returned HTTP 429 (rate limited). ${detail || "The provider asked for fewer requests."}`;
  }
  return `GDELT DOC 2.0 returned HTTP ${status}. ${detail}`.trim();
}

export async function fetchFreshNews(): Promise<NewsFeedResultWithDiagnostics> {
  const retrievedAt = new Date().toISOString();
  const started = Date.now();
  const params = new URLSearchParams({
    query: GDELT_QUERY,
    mode: "ArtList",
    format: "json",
    maxrecords: String(MAX_RECORDS),
    timespan: "7d",
    sort: "HybridRel",
  });

  try {
    const response = await fetch(`${GDELT_ENDPOINT}?${params.toString()}`, {
      headers: {
        Accept: "application/json,text/plain,*/*",
        "User-Agent": "mexico-auto-parts-control-tower/1.0 (news-intelligence)",
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: "no-store",
    });

    const bodyText = await response.text();
    const diagnostic: GdeltQueryDiagnostic = {
      query: "Combined Mexico automotive query",
      ok: response.ok,
      status: response.status,
      durationMs: Date.now() - started,
    };

    if (!response.ok) {
      const providerError = formatProviderError(response.status, bodyText);
      const retryAfterAt = response.status === 429 ? new Date(Date.now() + RETRY_AFTER_429_MS).toISOString() : undefined;
      return {
        articles: lastGoodResult?.articles ?? [],
        retrievedAt: lastGoodResult?.retrievedAt ?? retrievedAt,
        error: `${providerError} No fabricated headlines are shown.${lastGoodResult?.articles.length ? " Showing previously retrieved articles." : ""}`,
        stale: Boolean(lastGoodResult?.articles.length),
        diagnostics: [{ ...diagnostic, ok: false, error: providerError }],
        retryAfterAt,
        provider: "GDELT DOC 2.0",
      };
    }

    let data: GdeltResponse;
    try {
      data = JSON.parse(bodyText) as GdeltResponse;
    } catch {
      const providerError = `GDELT DOC 2.0 returned invalid JSON (HTTP ${response.status}). ${cleanText(bodyText, 160)}`;
      return {
        articles: lastGoodResult?.articles ?? [],
        retrievedAt: lastGoodResult?.retrievedAt ?? retrievedAt,
        error: `${providerError} No fabricated headlines are shown.${lastGoodResult?.articles.length ? " Showing previously retrieved articles." : ""}`,
        stale: Boolean(lastGoodResult?.articles.length),
        diagnostics: [{ ...diagnostic, ok: false, error: providerError }],
        provider: "GDELT DOC 2.0",
      };
    }

    const seen = new Set<string>();
    const articles: NewsArticle[] = [];
    for (const raw of Array.isArray(data.articles) ? data.articles : []) {
      const article = toArticle(raw);
      if (!article || seen.has(article.url)) continue;
      seen.add(article.url);
      articles.push(article);
    }
    articles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    const result: NewsFeedResultWithDiagnostics = {
      articles,
      retrievedAt,
      diagnostics: [{ ...diagnostic, ok: true, articleCount: articles.length }],
      provider: "GDELT DOC 2.0",
    };
    if (articles.length > 0) lastGoodResult = result;
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    const providerError = `GDELT DOC 2.0 request error: ${cleanText(message, 160)}`;
    return {
      articles: lastGoodResult?.articles ?? [],
      retrievedAt: lastGoodResult?.retrievedAt ?? retrievedAt,
      error: `${providerError} No fabricated headlines are shown.${lastGoodResult?.articles.length ? " Showing previously retrieved articles." : ""}`,
      stale: Boolean(lastGoodResult?.articles.length),
      diagnostics: [{ query: "Combined Mexico automotive query", ok: false, error: providerError, durationMs: Date.now() - started }],
      provider: "GDELT DOC 2.0",
    };
  }
}

export async function getLiveNewsFeed(): Promise<NewsFeedResultWithDiagnostics> {
  "use cache";
  cacheLife({ stale: 600, revalidate: 1800, expire: 7200 }); // 10m stale, 30m revalidate, 2h expire - fewer automatic requests
  cacheTag("news-feed");
  return fetchFreshNews();
}
