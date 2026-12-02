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
}

const GDELT_ENDPOINT = "https://api.gdeltproject.org/api/v2/doc/doc";
const MAX_RECORDS_PER_QUERY = 25;
const MAX_TOTAL_ARTICLES = 30;
const REQUEST_TIMEOUT_MS = 12000;
const INTER_QUERY_DELAY_MS = 5500; // GDELT asks for <= 1 request / 5 seconds

const GDELT_QUERIES: Array<{ label: string; query: string }> = [
  {
    label: "Mexico automotive supply chain core",
    query:
      '(Mexico OR "Nuevo Laredo" OR "Laredo Texas" OR "San Luis Potosi" OR Irapuato) (automotive OR "auto parts" OR "auto supplier" OR "supply chain" OR USMCA OR tariff OR customs OR "Highway 57" OR "cargo theft" OR factory OR manufacturing) sourcelang:english',
  },
  {
    label: "Mexico logistics disruption",
    query:
      '(Mexico OR "Nuevo Laredo" OR "Laredo Texas") (automotive OR "auto parts") (strike OR shutdown OR disruption OR flood OR hurricane OR earthquake OR blockade OR "border delay") sourcelang:english',
  },
];

let lastFreshFetchAt = 0;
let lastFreshFetchResult: NewsFeedResultWithDiagnostics | null = null;
const MIN_FRESH_FETCH_INTERVAL_MS = 60_000;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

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

function formatGdeltError(status: number, body: string): string {
  const detail = cleanText(body, 180);
  if (status === 429) {
    return `GDELT rate limited the request (HTTP 429). ${detail || "Requests must be spaced out."}`;
  }
  return `GDELT request failed (HTTP ${status}). ${detail}`.trim();
}

async function fetchGdeltQuery(query: string): Promise<{ articles: GdeltArticle[]; status: number }> {
  const params = new URLSearchParams({
    query,
    mode: "ArtList",
    format: "json",
    maxrecords: String(MAX_RECORDS_PER_QUERY),
    timespan: "7d",
    sort: "HybridRel",
  });

  const response = await fetch(`${GDELT_ENDPOINT}?${params.toString()}`, {
    headers: {
      Accept: "application/json,text/plain,*/*",
      "User-Agent": "mexico-auto-parts-control-tower/1.0 (news-intelligence)",
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: "no-store",
  });

  const bodyText = await response.text();
  if (!response.ok) {
    throw new Error(formatGdeltError(response.status, bodyText));
  }

  let data: GdeltResponse;
  try {
    data = JSON.parse(bodyText) as GdeltResponse;
  } catch {
    throw new Error(`GDELT returned invalid JSON (HTTP ${response.status}). ${cleanText(bodyText, 160)}`);
  }

  return { articles: Array.isArray(data.articles) ? data.articles : [], status: response.status };
}

export async function fetchFreshNews(options?: { force?: boolean }): Promise<NewsFeedResultWithDiagnostics> {
  const now = Date.now();
  if (!options?.force && lastFreshFetchResult && now - lastFreshFetchAt < MIN_FRESH_FETCH_INTERVAL_MS) {
    return {
      ...lastFreshFetchResult,
      stale: true,
      error:
        lastFreshFetchResult.error ??
        `Refresh cooldown active (${Math.ceil((MIN_FRESH_FETCH_INTERVAL_MS - (now - lastFreshFetchAt)) / 1000)}s). Showing last retrieved feed to avoid GDELT rate limits.`,
    };
  }

  const retrievedAt = new Date().toISOString();
  const diagnostics: GdeltQueryDiagnostic[] = [];
  const seen = new Set<string>();
  const articles: NewsArticle[] = [];
  let anySuccess = false;

  for (let i = 0; i < GDELT_QUERIES.length; i++) {
    const { label, query } = GDELT_QUERIES[i];
    const started = Date.now();
    try {
      const { articles: rawArticles, status } = await fetchGdeltQuery(query);
      anySuccess = true;
      diagnostics.push({ query: label, ok: true, status, articleCount: rawArticles.length, durationMs: Date.now() - started });
      for (const raw of rawArticles) {
        const article = toArticle(raw);
        if (!article) continue;
        if (seen.has(article.url)) continue;
        seen.add(article.url);
        articles.push(article);
        if (articles.length >= MAX_TOTAL_ARTICLES) break;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown GDELT error";
      const statusMatch = message.match(/HTTP (\d{3})/);
      diagnostics.push({
        query: label,
        ok: false,
        status: statusMatch ? Number(statusMatch[1]) : undefined,
        error: message,
        durationMs: Date.now() - started,
      });
    }

    if (articles.length >= MAX_TOTAL_ARTICLES) break;
    if (i < GDELT_QUERIES.length - 1) await sleep(INTER_QUERY_DELAY_MS);
  }

  articles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  let result: NewsFeedResultWithDiagnostics;
  if (!anySuccess) {
    const errors = diagnostics.map((d) => d.error).filter(Boolean).join(" | ");
    result = {
      articles: [],
      retrievedAt,
      error: `Live news retrieval failed. ${errors || "No successful GDELT response."} No fabricated headlines are shown.`,
      diagnostics,
    };
  } else {
    const failed = diagnostics.filter((d) => !d.ok).map((d) => d.error).filter(Boolean);
    result = {
      articles,
      retrievedAt,
      diagnostics,
      ...(failed.length > 0 ? { error: `Partial news retrieval: ${failed.join(" | ")}` } : {}),
    };
  }

  lastFreshFetchAt = Date.now();
  lastFreshFetchResult = result;
  return result;
}

export async function getLiveNewsFeed(): Promise<NewsFeedResultWithDiagnostics> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
  cacheTag("news-feed");
  return fetchFreshNews({ force: true });
}
