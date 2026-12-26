import CmsManager from "@/components/CmsManager";

export default function BlogAdminPage() {
  return (
    <CmsManager
      kind="blog"
      title="CMS / Blog Articles"
      subtitle="Publish and edit journal articles synced with MongoDB."
      fields={[
        { key: "category", label: "Category", placeholder: "SKINCARE, MAKEUP, EDUCATION, COMPANY" },
        { key: "excerpt", label: "Excerpt", multiline: true },
        { key: "author", label: "Author", placeholder: "Dr. Elena Vance" },
        { key: "authorRole", label: "Author Role", placeholder: "Lead Cosmetic Chemist" },
        { key: "readTime", label: "Read Time", placeholder: "5 MIN READ" },
        { key: "image", label: "Cover Image URL", placeholder: "https://..." },
        { key: "content", label: "Body Content (separate paragraphs with blank line)", multiline: true },
      ]}
    />
  );
}
