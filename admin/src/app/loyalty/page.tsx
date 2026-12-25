import SubmissionsView from "@/components/SubmissionsView";

export default function LoyaltyPage() {
  return (
    <SubmissionsView
      title="Loyalty Club Signups"
      subtitle="Members enrolled in The MIVRA Club via /loyalty."
      types={["loyalty"]}
      emptyText="No loyalty signups recorded yet."
    />
  );
}
