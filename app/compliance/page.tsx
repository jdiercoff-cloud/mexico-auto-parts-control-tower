import PlaceholderPage from "@/components/layout/placeholder-page";

export default function Page() {
  return (
    <PlaceholderPage
      title="Tariff & Compliance"
      description="Monitor tariff classifications, customs documentation, and trade requirements."
      path="/compliance"
      plannedFeatures={[
        "HTS code library",
        "Document completion status",
        "Tariff change watchlist",
        "USMCA eligibility checks",
      ]}
    />
  );
}
