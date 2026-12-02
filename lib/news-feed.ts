/**
 * Reads static Google News RSS snapshot produced by scripts/fetch-news.mjs.
 * No live external fetch happens in the browser or on page load.
 */
import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import { enrichArticles, type NewsArticle, type NewsFeedFile } from "@/lib/news-intelligence";

export interface NewsFeedResult {
  lastUpdated: string;
  articles: NewsArticle[];
  error?: string;
  stale?: boolean;
}

async function readNewsFile(): Promise<NewsFeedFile | null> {
  try {
    const filePath = path.join(process.cwd(), "public", "data", "news.json");
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as NewsFeedFile;
    if (!parsed || !Array.isArray(parsed.articles)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getStaticNewsFeed(): Promise<NewsFeedResult> {
  "use cache";
  cacheLife("hours");
  cacheTag("news");

  const feed = await readNewsFile();
  if (!feed) {
    return {
      lastUpdated: new Date().toISOString(),
      articles: [],
      error: "News data file is missing or invalid. Run scripts/fetch-news.mjs to seed public/data/news.json.",
    };
  }

  const articles = enrichArticles(feed);
  articles.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

  return {
    lastUpdated: feed.lastUpdated || new Date().toISOString(),
    articles,
  };
}
