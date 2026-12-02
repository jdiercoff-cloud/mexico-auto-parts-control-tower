import { NextRequest, NextResponse } from "next/server";
import { fetchFreshNews, REFRESH_COOLDOWN_MS, RETRY_AFTER_429_MS } from "@/lib/news-feed";

const REFRESH_COOKIE = "news-refresh-at";
const RETRY_COOKIE = "news-retry-after-at";

function parseMs(value: string | undefined): number | null {
  if (!value) return null;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export async function GET(request: NextRequest) {
  const now = Date.now();
  const refreshAt = parseMs(request.cookies.get(REFRESH_COOKIE)?.value);
  const retryAt = parseMs(request.cookies.get(RETRY_COOKIE)?.value);
  const blockUntil = Math.max(refreshAt ?? 0, retryAt ?? 0);

  if (blockUntil > now) {
    const seconds = Math.ceil((blockUntil - now) / 1000);
    const reason = (retryAt ?? 0) > now ? "Provider rate limit cooldown active" : "Refresh cooldown active";
    return NextResponse.json(
      {
        articles: [],
        retrievedAt: new Date(now).toISOString(),
        error: `${reason}. Another GDELT attempt can be made after ${new Date(blockUntil).toISOString()}. No fabricated headlines are shown.`,
        retryAfterAt: new Date(blockUntil).toISOString(),
        cooldown: true,
        provider: "GDELT DOC 2.0",
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store, max-age=0",
          "Retry-After": String(seconds),
        },
      },
    );
  }

  const result = await fetchFreshNews();
  const response = NextResponse.json(result, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });

  // Cookie-based cooldown works across Vercel serverless instances for the same user/browser.
  response.cookies.set(REFRESH_COOKIE, String(now + REFRESH_COOLDOWN_MS), {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: Math.ceil(REFRESH_COOLDOWN_MS / 1000),
  });

  const is429 = result.diagnostics?.some((d) => d.status === 429);
  if (is429) {
    const retryUntil = now + RETRY_AFTER_429_MS;
    response.cookies.set(RETRY_COOKIE, String(retryUntil), {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: Math.ceil(RETRY_AFTER_429_MS / 1000),
    });
  } else {
    response.cookies.set(RETRY_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 0 });
  }

  return response;
}
