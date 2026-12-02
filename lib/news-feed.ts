import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import {
  assessImpact,
  buildArticleId,
  classifyCategory,
  GDELT_QUERIES,
  NEWS_CATEGORIES,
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

const GDELT_ENDPOINT = "https://api.gdeltproject.org/api/v2/doc/doc";
const MAX_RECORDS_PER_QUERY = 6;
const MAX_TOTAL_ARTICLES = 24;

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

async function fetchGdeltQuery(query: string): Promise<GdeltArticle[]> {
  const params = new URLSearchParams({
    query,
    mode: "ArtList",
    format: "json",
    maxrecords: String(MAX_RECORDS_PER_QUERY),
    timespan: "7d",
    sort: "HybridRel",
  });

  const response = await fetch(`${GDELT_ENDPOINT}?${params.toString()}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) {
    throw new Error(`GDELT request failed: ${response.status}`);
  }

  const data = (await response.json()) as GdeltResponse;
  return Array.isArray(data.articles) ? data.articles : [];
}

export async function fetchFreshNews(): Promise<NewsFeedResult> {
  const retrievedAt = new Date().toISOString();
  try {
    const queries = NEWS_CATEGORIES.map((category) => GDELT_QUERIES[category]);
    const results = await Promise.allSettled(queries.map((q) => fetchGdeltQuery(q)));

    const seen = new Set<string>();
    const articles: NewsArticle[] = [];
    let anySuccess = false;

    for (const result of results) {
      if (result.status !== "fulfilled") continue;
      anySuccess = true;
      for (const raw of result.value) {
        const article = toArticle(raw);
        if (!article) continue;
        if (seen.has(article.url)) continue;
        seen.add(article.url);
        articles.push(article);
        if (articles.length >= MAX_TOTAL_ARTICLES) break;
      }
      if (articles.length >= MAX_TOTAL_ARTICLES) break;
    }

    articles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    if (!anySuccess) {
      return {
        articles: [],
        retrievedAt,
        error: "The GDELT news service could not be reached. No fabricated headlines are shown.",
      };
    }

    return { articles, retrievedAt };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown news retrieval error";
    return {
      articles: [],
      retrievedAt,
      error: `News retrieval failed: ${message}. No fabricated headlines are shown.`,
    };
  }
}

export async function getLiveNewsFeed(): Promise<NewsFeedResult> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
  cacheTag("news-feed");
  return fetchFreshNews();
}
