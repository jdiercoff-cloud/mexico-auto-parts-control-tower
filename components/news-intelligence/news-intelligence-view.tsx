"use client";

import { useMemo, useState, useTransition } from "react";
import PageIntro from "@/components/layout/page-intro";
import ChartCard from "@/components/overview/chart-card";
import ScenarioBadge from "@/components/overview/scenario-badge";
import { StateBadge } from "@/components/shared/status-badges";
import {
  NEWS_CATEGORIES,
  type ImpactLevel,
  type NewsArticle,
  type NewsCategory,
  type NewsFeedResult,
} from "@/lib/news-intelligence";

interface Diagnostic {
  query: string;
  ok: boolean;
  status?: number;
  articleCount?: number;
  error?: string;
  durationMs: number;
}

interface FeedWithDiagnostics extends NewsFeedResult {
  diagnostics?: Diagnostic[];
  retryAfterAt?: string;
  provider?: string;
  cooldown?: boolean;
}

const impactStyles: Record<ImpactLevel, string> = {
  High: "bg-rose-50 text-rose-700 ring-rose-200",
  Medium: "bg-amber-50 text-amber-700 ring-amber-200",
  Low: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function ArticleCard({ article }: { article: NewsArticle }) {
  return (
    <article className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-700">
            {article.category}
          </span>
          <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${impactStyles[article.impact]}`}>
            {article.impact} potential impact
          </span>
        </div>
        <StateBadge state="Illustrative" />
      </div>
      <h3 className="mt-3 text-sm font-semibold leading-6 text-slate-950">
        <a href={article.url} target="_blank" rel="noreferrer noopener" className="hover:text-maroon-700 hover:underline">
          {article.title}
        </a>
      </h3>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
        <span className="font-medium text-slate-700">{article.source}</span>
        <span>Published: {formatDateTime(article.publishedAt)}</span>
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-600">{article.summary}</p>
      <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-[11px] leading-5 text-slate-600">
        <p><span className="font-semibold text-slate-800">Relevance:</span> {article.relevance.join("; ")}</p>
        <p><span className="font-semibold text-slate-800">AI-generated impact assessment:</span> {article.impactExplanation}</p>
        <p className="text-slate-500">Assessment is heuristic and not a confirmed disruption.</p>
      </div>
      <div className="mt-4 border-t border-slate-100 pt-3">
        <a href={article.url} target="_blank" rel="noreferrer noopener" className="text-xs font-semibold text-maroon-700 hover:text-maroon-800 hover:underline">
          Open original source →
        </a>
      </div>
    </article>
  );
}

export default function NewsIntelligenceView({ initialFeed }: { initialFeed: FeedWithDiagnostics }) {
  const [feed, setFeed] = useState<FeedWithDiagnostics>(initialFeed);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>("All");
  const [isPending, startTransition] = useTransition();
  const [retryAfterAt, setRetryAfterAt] = useState<string | undefined>(initialFeed.retryAfterAt);

  const filteredArticles = useMemo(() => {
    if (selectedCategory === "All") return feed.articles;
    return feed.articles.filter((a) => a.category === selectedCategory);
  }, [feed.articles, selectedCategory]);

  async function refresh() {
    startTransition(async () => {
      try {
        const res = await fetch("/api/news", { cache: "no-store" });
        const data = (await res.json()) as FeedWithDiagnostics;

        if (data.retryAfterAt) setRetryAfterAt(data.retryAfterAt);
        else if (res.ok) setRetryAfterAt(undefined);

        if (!res.ok) {
          // 429/cooldown: preserve previously retrieved articles, show actual error.
          setFeed((prev) => ({
            ...prev,
            error: data.error || `News refresh failed (HTTP ${res.status}).`,
            stale: prev.articles.length > 0,
            retryAfterAt: data.retryAfterAt ?? prev.retryAfterAt,
            diagnostics: data.diagnostics ?? prev.diagnostics,
          }));
          return;
        }

        // Successful response: if it has error but also old articles in prev and no new articles, preserve old.
        if (data.error && data.articles.length === 0 && feed.articles.length > 0) {
          setFeed((prev) => ({ ...prev, ...data, articles: prev.articles, stale: true }));
        } else {
          setFeed(data);
        }
      } catch (err) {
        setFeed((prev) => ({
          ...prev,
          error: err instanceof Error ? `${err.message}${prev.articles.length > 0 ? " Showing previously retrieved articles." : ""}` : "News refresh failed.",
          stale: prev.articles.length > 0,
        }));
      }
    });
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 text-slate-900">
      <PageIntro
        headingId="news-intelligence-heading"
        eyebrow="News & intelligence"
        title="News & Intelligence"
        description="Live external news retrieved from the GDELT 2.0 DOC API, filtered for Mexico–US automotive supply chain relevance. Impact labels are AI-generated assessments, not confirmed disruptions."
        badgeLabel="Live external news"
        note={`Last updated: ${formatDateTime(feed.retrievedAt)}${feed.stale ? " (showing previously retrieved/cached articles)" : ""}`}
      />

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
        <div className="flex flex-wrap items-center gap-2">
          <StateBadge state="Requires verification" />
          <p className="font-semibold">Accuracy notice</p>
        </div>
        <p className="mt-2">
          Headlines, sources, publication dates, and links come from GDELT. Supply-chain impact labels and relevance notes are <strong>AI-generated assessments</strong> for analyst triage only. They are not confirmed disruptions, and no article is claimed to directly affect Flexitech, Okawa, Highway 57, or the Laredo crossing without evidence in the article. Existing simulated shipment data remains separate from this live news feed.
        </p>
      </div>

      {feed.error ? (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          <p className="font-semibold">News retrieval issue</p>
          <p className="mt-1 text-xs leading-5 break-words">{feed.error}</p>
          {retryAfterAt ? (
            <p className="mt-2 text-xs font-medium">Next attempt allowed after: {formatDateTime(retryAfterAt)}</p>
          ) : null}
          {feed.diagnostics?.length ? (
            <details className="mt-3 rounded-lg border border-rose-200 bg-white/70 p-3 text-[11px] text-rose-900">
              <summary className="cursor-pointer font-semibold">Diagnostic details</summary>
              <ul className="mt-2 space-y-1">
                {feed.diagnostics.map((d) => (
                  <li key={d.query}>
                    <span className="font-medium">{d.query}:</span> {d.ok ? `ok (HTTP ${d.status ?? "?"}, ${d.articleCount ?? 0} articles, ${d.durationMs}ms)` : d.error ?? "failed"}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </div>
      ) : null}

      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm" role="group" aria-label="Filter news by category">
          {(["All", ...NEWS_CATEGORIES] as NewsCategory[]).map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${selectedCategory === category ? "bg-maroon-800 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}
            >
              {category === "All" ? "All categories" : category}
            </button>
          ))}
        </div>

        <div className="flex flex-col items-start gap-1 sm:items-end">
          <button type="button" onClick={refresh} disabled={isPending} className="inline-flex items-center justify-center rounded-lg bg-maroon-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-maroon-700 disabled:cursor-not-allowed disabled:opacity-60">
            {isPending ? "Refreshing…" : "Refresh news"}
          </button>
          <p className="text-[11px] text-slate-500">Manual refresh is cooldown-limited to reduce GDELT 429 rate limits.</p>
        </div>
      </section>

      <ChartCard
        title="Live news feed"
        description="Real articles from GDELT. Publication time is from the source; retrieval time is shown above."
        footer="GDELT provides publicly available news metadata. Summaries may be excerpted from source metadata; open the original article for full reporting. This page uses one combined GDELT query and caching/cooldowns to reduce rate limiting."
      >
        {filteredArticles.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600">
            {feed.error
              ? "No articles available. The feed could not be retrieved and there are no previously retrieved articles to display."
              : "No relevant articles found for the selected category in the current retrieval window."}
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {filteredArticles.map((article) => <ArticleCard key={article.id} article={article} />)}
          </div>
        )}
      </ChartCard>

      <footer className="border-t border-slate-200 pt-6 text-xs leading-5 text-slate-500">
        <div className="flex flex-wrap gap-2">
          <ScenarioBadge label="Live external source" />
          <ScenarioBadge label="AI impact assessment" />
        </div>
        <p className="mt-3">News data is retrieved from GDELT DOC 2.0 and cached server-side to limit requests. Simulated shipment data elsewhere in this dashboard is not derived from news articles.</p>
      </footer>
    </div>
  );
}
