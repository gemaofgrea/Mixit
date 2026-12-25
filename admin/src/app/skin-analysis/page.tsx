import CmsManager from "@/components/CmsManager";

export default function SkinAnalysisAdminPage() {
  return (
    <CmsManager
      kind="skin-rule"
      title="Skin Analysis AI Rules"
      subtitle="Configure quiz concern-to-keyword mapping rules for /skin-analysis."
      titleLabel="Skin Concern Name"
      fields={[
        { key: "keyword", label: "Product Search Keyword", placeholder: "serum, cream, lifting" },
        { key: "advice", label: "Routine Advice", multiline: true },
      ]}
    />
  );
}
