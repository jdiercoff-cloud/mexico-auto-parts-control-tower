import "server-only";

import Link from "next/link";
import ChartCard from "@/components/overview/chart-card";
import { StateBadge } from "@/components/shared/status-badges";
import { getLiveNewsFeed } from "@/lib/news-feed";
import type { ImpactLevel, NewsArticle } from "@/lib/news-intelligence";

const impactStyles: Record<ImpactLevel, string> = {
  High: "bg-rose-50 text-rose-700 ring-rose-200",
  Medium: "bg-amber-50 text-amber-700 ring-amber-200",
  Low: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function isProjectRelevant(article: NewsArticle) {
  const text = article.relevance.join(" ").toLowerCase();
  return (
    text.includes("flexitech") ||
    text.includes("okawa") ||
    text.includes("highway 57") ||
    text.includes("laredo")
  );
}

export default async function LatestNewsIntelligence() {
  const feed = await getLiveNewsFeed();
  const topFive = feed.articles.slice(0, 5);

  return (
    <ChartCard
      title="Latest News & Intelligence"
      description="Five most recent relevant external news items retrieved from GDELT. Impact labels are AI-generated assessments, not confirmed disruptions."
      footer={
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>
            Last updated: {formatDateTime(feed.retrievedAt)}
            {feed.stale ? " (cached/cooldown)" : ""}
          </span>
          <Link
            href="/news-intelligence"
            className="font-semibold text-maroon-700 hover:text-maroon-800 hover:underline"
          >
            View all news →
          </Link>
        </div>
      }
    >
      {feed.error && topFive.length === 0 ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs leading-5 text-rose-900">
          <p className="font-semibold">News retrieval issue</p>
          <p className="mt-1 break-words">{feed.error}</p>
        </div>
      ) : topFive.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
          No relevant articles found in the current retrieval window.
        </div>
      ) : (
        <div className="space-y-3">
          {feed.error ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-900 break-words">
              {feed.error}
            </div>
          ) : null}
          {topFive.map((article) => {
            const highlighted = isProjectRelevant(article);
            return (
              <article
                key={article.id}
                className={`rounded-lg border p-3 ${
                  highlighted
                    ? "border-maroon-200 bg-maroon-50/30"
                    : "border-slate-200 bg-slate-50/60"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${impactStyles[article.impact]}`}
                  >
                    {article.impact} potential impact
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    {article.category}
                  </span>
                  {highlighted ? <StateBadge state="Requires verification" /> : null}
                </div>
                <h4 className="mt-2 text-sm font-semibold leading-5 text-slate-950">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="hover:text-maroon-700 hover:underline"
                  >
                    {article.title}
                  </a>
                </h4>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
                  <span>{article.source}</span>
                  <span>Published: {formatDateTime(article.publishedAt)}</span>
                </div>
                <p className="mt-2 text-[11px] leading-5 text-slate-600">
                  <span className="font-semibold text-slate-700">AI assessment:</span>{" "}
                  {article.impactExplanation}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </ChartCard>
  );
}
