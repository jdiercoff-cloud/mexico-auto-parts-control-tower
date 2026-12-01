import PlaceholderPage from "@/components/layout/placeholder-page";

export default function Page() {
  return (
    <PlaceholderPage
      title="Supplier Management"
      description="Manage supplier profiles, performance, and risk across Mexico."
      path="/suppliers"
      plannedFeatures={[
        "Supplier scorecards",
        "Facility and part catalog",
        "Quality and delivery history",
        "Capacity and concentration risk",
      ]}
    />
  );
}
