import PlaceholderPage from "@/components/layout/placeholder-page";

export default function Page() {
  return (
    <PlaceholderPage
      title="Shipment Visibility"
      description="Track automotive parts from Mexican facilities through customs and U.S. delivery."
      path="/shipments"
      plannedFeatures={[
        "Milestone timeline by shipment",
        "Border crossing dwell time",
        "Exception and delay alerts",
        "Carrier and route visibility",
      ]}
    />
  );
}
