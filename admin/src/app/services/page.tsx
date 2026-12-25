import CmsManager from "@/components/CmsManager";

export default function ServicesAdminPage() {
  return (
    <CmsManager
      kind="service"
      title="Services & Spa Treatments"
      subtitle="Manage spa offerings displayed on /services and /book."
      fields={[
        { key: "time", label: "Duration", placeholder: "60 MIN" },
        { key: "price", label: "Price", placeholder: "$120 or FREE" },
        { key: "desc", label: "Short Description", multiline: true },
        { key: "image", label: "Image URL", placeholder: "https://..." },
      ]}
    />
  );
}
