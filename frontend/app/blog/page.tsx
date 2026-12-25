"use client";

import { useEffect, useState, useMemo } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BlogArticle } from "@/lib/data";
import { apiRequest } from "@/lib/api";

export default function BlogPage() {
  const categories = ["ALL", "SKINCARE", "MAKEUP", "EDUCATION", "COMPANY"];
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("ALL");

  useEffect(() => {
    let active = true;
    apiRequest<{
      data?: Array<{
        slug?: string;
        title: string;
        createdAt?: string;
        data?: { category?: string; excerpt?: string; author?: string; readTime?: string; image?: string; content?: string };
      }>;
    }>("/content/cms/blog")
      .then((res) => {
        if (!active) return;
        const list = res?.data || [];
        const mapped: BlogArticle[] = list.map((item) => ({
          slug: item.slug || item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""),
          title: item.title,
          excerpt: item.data?.excerpt || "",
          category: (item.data?.category || "SKINCARE").toUpperCase(),
          date: item.createdAt
            ? new Date(item.createdAt)
                .toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
                .toUpperCase()
            : "",
          readTime: item.data?.readTime || "4 MIN READ",
          author: { name: item.data?.author || "MIVRA Team", role: "Editorial" },
          image: item.data?.image || "",
          sections: item.data?.content ? [{ heading: "", body: item.data.content }] : [],
        }));
        setArticles(mapped);
      })
      .catch(() => {
        if (active) setArticles([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === "ALL") return articles;
    return articles.filter((a) => a.category === activeCategory);
  }, [activeCategory, articles]);

  const featured = activeCategory === "ALL" ? filtered[0] : null;
  const gridArticles = featured ? filtered.slice(1) : filtered;

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 md:px-8 pt-20 pb-32">
        <div className="text-center mb-12">
          <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 block mb-3">
            STORIES &amp; SCIENCE
          </span>
          <h1 className="font-cormorant font-normal text-5xl md:text-6xl tracking-wide">
            THE JOURNAL
          </h1>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center justify-center gap-6 md:gap-8 border-b border-gray-200 pb-4 mb-16 overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`text-xs font-semibold tracking-widest uppercase pb-1 whitespace-nowrap cursor-pointer transition-colors ${
                activeCategory === cat
                  ? "text-black border-b border-black"
                  : "text-gray-400 hover:text-black"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-xs tracking-widest uppercase text-gray-400">
            Loading journal articles...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 border border-gray-200 bg-white rounded-sm">
            <p className="text-sm text-gray-500">
              {activeCategory === "ALL"
                ? "No articles published yet. Add articles in Admin → Blog."
                : `No articles published under ${activeCategory} yet.`}
            </p>
          </div>
        ) : (
          <>
            {/* Featured Article */}
            {featured && (
              <Link
                href={`/blog/${featured.slug}`}
                className="group grid grid-cols-1 lg:grid-cols-2 gap-10 bg-white border border-gray-100 rounded-sm overflow-hidden mb-16 shadow-sm"
              >
                <div className="aspect-[4/3] lg:aspect-auto bg-stone-100 overflow-hidden">
                  {featured.image && (
                    <img
                      src={featured.image}
                      alt={featured.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  )}
                </div>
                <div className="p-8 md:p-12 flex flex-col justify-center">
                  <div className="flex items-center gap-4 mb-4">
                    <span className="text-[10px] font-bold tracking-widest uppercase bg-black text-white px-2.5 py-1 rounded-sm">
                      FEATURED
                    </span>
                    <span className="text-[10px] font-semibold tracking-widest text-gray-400">
                      {featured.category} &bull; {featured.readTime}
                    </span>
                  </div>
                  <h2 className="font-cormorant text-4xl md:text-5xl mb-4 group-hover:text-gray-600 transition-colors">
                    {featured.title}
                  </h2>
                  <p className="text-sm text-gray-600 leading-relaxed mb-8">{featured.excerpt}</p>
                  <span className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase pb-1 border-b border-black w-max">
                    READ ARTICLE <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </span>
                </div>
              </Link>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
              {gridArticles.map((article) => (
                <Link href={`/blog/${article.slug}`} key={article.slug} className="group block">
                  <div className="w-full aspect-[4/3] bg-stone-100 rounded-sm mb-6 overflow-hidden relative shadow-sm">
                    {article.image && (
                      <img
                        src={article.image}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        loading="lazy"
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-4 mb-3">
                    <span className="text-[10px] font-semibold tracking-widest uppercase text-black">
                      {article.category}
                    </span>
                    <span className="text-[10px] tracking-widest text-gray-400">
                      {article.date ? `${article.date} • ` : ""}
                      {article.readTime}
                    </span>
                  </div>
                  <h2 className="font-cormorant font-normal text-3xl mb-3 group-hover:text-gray-600 transition-colors">
                    {article.title}
                  </h2>
                  <p className="text-sm text-gray-500 mb-4 leading-relaxed">{article.excerpt}</p>
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase pb-1 border-b border-black w-max group-hover:border-gray-500 transition-colors">
                    READ MORE <ArrowRight className="w-3 h-3" strokeWidth={1.5} />
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
