import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogArticle } from "@/lib/data";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

async function findArticle(slug: string): Promise<BlogArticle | null> {
  try {
    const res = await fetch(`${API_BASE}/content/cms/blog`, { cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    const list: Array<{
      slug?: string;
      title: string;
      createdAt?: string;
      data?: {
        category?: string;
        excerpt?: string;
        author?: string;
        authorRole?: string;
        readTime?: string;
        image?: string;
        content?: string;
        sections?: Array<{ heading?: string; body: string }>;
      };
    }> = json?.data || [];

    const match = list.find(
      (item) =>
        (item.slug || item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "")) === slug
    );
    if (!match) return null;

    const sections =
      Array.isArray(match.data?.sections) && match.data.sections.length > 0
        ? match.data.sections.map((s) => ({ heading: s.heading || "", body: s.body }))
        : match.data?.content
        ? match.data.content
            .split(/\n{2,}/)
            .filter(Boolean)
            .map((p) => ({ heading: "", body: p }))
        : [];

    return {
      slug,
      title: match.title,
      excerpt: match.data?.excerpt || "",
      category: (match.data?.category || "SKINCARE").toUpperCase(),
      date: match.createdAt
        ? new Date(match.createdAt)
            .toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
            .toUpperCase()
        : "",
      readTime: match.data?.readTime || "4 MIN READ",
      author: { name: match.data?.author || "MIVRA Team", role: match.data?.authorRole || "Editorial" },
      image: match.data?.image || "",
      sections,
    };
  } catch {
    return null;
  }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await findArticle(slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-4xl mx-auto w-full px-4 md:px-8 pt-20 pb-32">
        <Link
          href="/blog"
          className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase mb-12 hover:text-gray-500 transition-colors w-max"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> BACK TO JOURNAL
        </Link>
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <span className="text-[10px] font-semibold tracking-widest uppercase text-black bg-gray-100 px-3 py-1 rounded-sm">
            {article.category}
          </span>
          <span className="text-[10px] tracking-widest text-gray-400">
            {article.date ? `${article.date} • ` : ""}
            {article.readTime}
          </span>
        </div>
        <h1 className="font-cormorant font-normal text-4xl md:text-6xl tracking-wide mb-6 leading-[1.1]">
          {article.title}
        </h1>
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-10">
          By <span className="text-black font-semibold">{article.author.name}</span> — {article.author.role}
        </p>

        {article.image && (
          <div className="w-full aspect-[16/9] bg-stone-100 rounded-sm mb-14 overflow-hidden">
            <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="max-w-none space-y-8 text-gray-700 leading-relaxed">
          {article.excerpt && (
            <p className="text-xl font-serif text-black leading-snug">{article.excerpt}</p>
          )}
          {article.sections.map((section, idx) => (
            <section key={`${section.heading}-${idx}`}>
              {section.heading && (
                <h2 className="text-2xl font-cormorant font-normal text-black mb-3">
                  {section.heading}
                </h2>
              )}
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">{section.body}</p>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
