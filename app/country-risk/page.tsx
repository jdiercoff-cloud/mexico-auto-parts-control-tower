import PlaceholderPage from "@/components/layout/placeholder-page";

export default function Page() {
  return (
    <PlaceholderPage
      title="Country Risk"
      description="Compare country-level risks that affect cross-border automotive operations."
      path="/country-risk"
      plannedFeatures={[
        "Risk heatmap",
        "Political and economic indicators",
        "Infrastructure disruption signals",
        "Supplier exposure by country",
      ]}
    />
  );
}
