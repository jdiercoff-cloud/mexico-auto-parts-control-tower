/**
 * Reads static Google News RSS snapshot produced by scripts/fetch-news.mjs.
 * No live external fetch happens in the browser or on page load.
 */
import "server-only";

import newsFile from "@/public/data/news.json";
import { enrichArticles, type NewsArticle, type NewsFeedFile } from "@/lib/news-intelligence";

export interface NewsFeedResult {
  lastUpdated: string;
  articles: NewsArticle[];
  error?: string;
  stale?: boolean;
}

// The snapshot is bundled at build time. Every news update is a git commit,
// which triggers a rebuild, so this matches the old cached file read and also
// works in static-export mode (STATIC_EXPORT=1) where "use cache" is unavailable.
function readNewsFile(): NewsFeedFile | null {
  const parsed = newsFile as NewsFeedFile;
  if (!parsed || !Array.isArray(parsed.articles)) return null;
  return parsed;
}

export async function getStaticNewsFeed(): Promise<NewsFeedResult> {
  const feed = readNewsFile();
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
