import SubmissionsView from "@/components/SubmissionsView";

export default function CalendarPage() {
  return (
    <SubmissionsView
      title="Spa & Booking Calendar"
      subtitle="Live appointment requests submitted via /book."
      types={["booking"]}
      emptyText="No appointment bookings received yet."
    />
  );
}
