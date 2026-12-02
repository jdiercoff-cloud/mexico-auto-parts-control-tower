import { connection, NextResponse } from "next/server";
import { fetchFreshNews } from "@/lib/news-feed";

export async function GET() {
  await connection();
  const result = await fetchFreshNews();
  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
