"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BlogArticle } from "@/lib/data";
import { apiRequest } from "@/lib/api";

export default function Blog() {
  const [posts, setPosts] = useState<BlogArticle[]>([]);

  useEffect(() => {
    let active = true;
    apiRequest<{
      data?: Array<{
        slug?: string;
        title: string;
        createdAt?: string;
        data?: { category?: string; excerpt?: string; author?: string; readTime?: string; image?: string };
      }>;
    }>("/content/cms/blog")
      .then((res) => {
        if (!active) return;
        const list = res?.data || [];
        const mapped: BlogArticle[] = list.slice(0, 3).map((item) => ({
          slug: item.slug || item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""),
          title: item.title,
          excerpt: item.data?.excerpt || "",
          category: (item.data?.category || "SKINCARE").toUpperCase(),
          date: "",
          readTime: item.data?.readTime || "4 MIN READ",
          author: { name: item.data?.author || "MIVRA Team", role: "Editorial" },
          image: item.data?.image || "",
          sections: [],
        }));
        setPosts(mapped);
      })
      .catch(() => {
        if (active) setPosts([]);
      });
    return () => {
      active = false;
    };
  }, []);

  if (posts.length === 0) {
    return null;
  }

  return (
    <section className="w-full max-w-7xl mx-auto px-8 py-20 border-t border-gray-100">
      <div className="flex items-end justify-between mb-12">
        <h2 className="font-cormorant font-normal text-4xl md:text-5xl">BLOG</h2>
        <Link
          href="/blog"
          className="text-xs font-semibold tracking-widest border-b border-black pb-1 hover:text-gray-600 hover:border-gray-600 transition-colors uppercase"
        >
          READ MORE
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {posts.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="group flex flex-col">
            <div className="w-full aspect-[4/3] bg-stone-100 mb-6 rounded-sm relative overflow-hidden">
              {post.image && (
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                />
              )}
            </div>
            <h3 className="font-semibold text-sm mb-3 leading-snug group-hover:opacity-70 transition-opacity">
              {post.title}
            </h3>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">{post.excerpt}</p>
            <span className="text-xs font-semibold tracking-widest border-b border-black pb-1 group-hover:text-gray-600 group-hover:border-gray-600 transition-colors uppercase mt-auto self-start">
              LEARN MORE
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
