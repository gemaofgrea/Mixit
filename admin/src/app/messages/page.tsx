import SubmissionsView from "@/components/SubmissionsView";

export default function MessagesPage() {
  return (
    <SubmissionsView
      title="Customer Messages & Newsletter"
      subtitle="Live Contact, Feedback, and Newsletter submissions."
      types={["contact", "feedback", "newsletter"]}
      emptyText="No messages found under this tab."
    />
  );
}
