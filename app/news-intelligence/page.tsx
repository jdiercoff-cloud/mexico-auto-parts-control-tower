import { getStaticNewsFeed } from "@/lib/news-feed";
import NewsIntelligenceView from "@/components/news-intelligence/news-intelligence-view";

export default async function Page() {
  const feed = await getStaticNewsFeed();
  return <NewsIntelligenceView initialFeed={feed} />;
}
