import ExecutiveOverview from "@/components/overview/executive-overview";
import { shipments } from "@/data/shipments";

export default function Home() {
  return <ExecutiveOverview shipments={shipments} />;
}
