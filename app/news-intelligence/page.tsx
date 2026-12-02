import { getLiveNewsFeed } from "@/lib/news-feed";
import NewsIntelligenceView from "@/components/news-intelligence/news-intelligence-view";

export default async function Page() {
  const initialFeed = await getLiveNewsFeed();
  return <NewsIntelligenceView initialFeed={initialFeed} />;
}
