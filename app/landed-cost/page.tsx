import PlaceholderPage from "@/components/layout/placeholder-page";

export default function Page() {
  return (
    <PlaceholderPage
      title="Landed Cost Analysis"
      description="Understand the total cost of delivering parts from Mexico into the United States."
      path="/landed-cost"
      plannedFeatures={[
        "Freight and duty breakdown",
        "Currency and fuel sensitivity",
        "Cost by supplier and crossing",
        "Scenario comparison",
      ]}
    />
  );
}
