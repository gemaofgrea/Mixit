import CmsManager from "@/components/CmsManager";

export default function FaqAdminPage() {
  return (
    <CmsManager
      kind="faq"
      title="FAQ Center"
      subtitle="Manage frequently asked questions synced with /faq."
      titleLabel="Question"
      fields={[{ key: "answer", label: "Answer", multiline: true }]}
    />
  );
}
