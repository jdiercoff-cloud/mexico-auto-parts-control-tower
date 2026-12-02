/**
 * Fetches Mexico auto parts & tariffs news from Google News RSS.
 * Writes to public/data/news.json. Keeps existing file on failure/0 items.
 *
 * Usage: node scripts/fetch-news.mjs
 */
import fs from "node:fs/promises";
import path from "node:path";
import Parser from "rss-parser";

const RSS_URL =
  "https://news.google.com/rss/search?q=(Mexico+OR+USMCA)+AND+(%22auto+parts%22+OR+automotive)+AND+tariffs&hl=en-US&gl=US&ceid=US:en";
const OUT_FILE = path.join(process.cwd(), "public", "data", "news.json");
const MAX_ARTICLES = 15;

const parser = new Parser({
  timeout: 15000,
  headers: {
    "User-Agent": "mexico-auto-parts-control-tower-news-fetcher/1.0",
    Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
  },
});

function cleanTitle(rawTitle = "", source = "") {
  let title = String(rawTitle).replace(/\s+/g, " ").trim();
  if (!title) return "";
  // Strip trailing " - Source Name" if present
  const dash = title.lastIndexOf(" - ");
  if (dash > 20) {
    const tail = title.slice(dash + 3).trim();
    if (!source || tail.toLowerCase() === source.toLowerCase() || tail.length < 80) {
      title = title.slice(0, dash).trim();
    }
  }
  return title;
}

function toIsoDate(value) {
  const d = new Date(value ?? "");
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  return d.toISOString();
}

async function readExisting() {
  try {
    const raw = await fs.readFile(OUT_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.articles)) return parsed;
  } catch {
    // no existing file or invalid
  }
  return null;
}

async function main() {
  const existing = await readExisting();
  let feed;
  try {
    feed = await parser.parseURL(RSS_URL);
  } catch (err) {
    console.error("RSS fetch failed:", err instanceof Error ? err.message : err);
    if (existing) {
      console.error("Keeping existing news.json intact.");
      return;
    }
    throw err;
  }

  const items = Array.isArray(feed?.items) ? feed.items : [];
  const seen = new Set();
  const articles = [];

  for (const item of items) {
    const source = String(item.source?.title ?? item.creator ?? "").replace(/\s+/g, " ").trim() || "Google News";
    const title = cleanTitle(item.title, source);
    const link = String(item.link ?? item.guid ?? "").trim();
    if (!title || !link) continue;
    let url;
    try {
      url = new URL(link);
      if (url.protocol !== "http:" && url.protocol !== "https:") continue;
    } catch {
      continue;
    }
    const dedupeKey = link.toLowerCase();
    if (seen.has(dedupeKey) || seen.has(title.toLowerCase())) continue;
    seen.add(dedupeKey);
    seen.add(title.toLowerCase());
    articles.push({
      title,
      link: url.toString(),
      pubDate: toIsoDate(item.isoDate || item.pubDate),
      source,
    });
  }

  articles.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
  const top = articles.slice(0, MAX_ARTICLES);

  if (top.length === 0) {
    console.error("RSS returned 0 usable items.");
    if (existing) {
      console.error("Keeping existing news.json intact.");
      return;
    }
    throw new Error("No articles fetched and no existing news.json to preserve.");
  }

  const output = {
    lastUpdated: new Date().toISOString(),
    articles: top,
  };

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  await fs.writeFile(OUT_FILE, JSON.stringify(output, null, 2) + "\n", "utf8");
  console.log(`Wrote ${top.length} articles to ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
