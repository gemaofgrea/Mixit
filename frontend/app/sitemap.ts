import type { MetadataRoute } from "next";
import { API_BASE_URL } from "@/lib/api";

async function safeFetchList<T>(path: string): Promise<T[]> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

  const staticRoutes = [
    "",
    "/shop",
    "/makeup",
    "/brand",
    "/services",
    "/book",
    "/skin-analysis",
    "/loyalty",
    "/blog",
    "/faq",
    "/shipping",
    "/where-to-buy",
    "/distributor",
    "/careers",
    "/contact",
    "/feedback",
    "/legal/privacy",
    "/legal/terms",
    "/legal/cookie",
    "/legal/offer",
    "/legal/loyalty-terms",
  ];

  const [products, blogs, services] = await Promise.all([
    safeFetchList<{ _id: string; updatedAt?: string }>("/product?limit=100"),
    safeFetchList<{ slug?: string; title: string; updatedAt?: string }>("/content/cms/blog"),
    safeFetchList<{ slug?: string; title: string; updatedAt?: string }>("/content/cms/service"),
  ]);

  const toSlug = (slug: string | undefined, title: string) =>
    slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

  return [
    ...staticRoutes.map((route) => ({
      url: `${siteUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: (route === "" || route === "/shop" || route === "/makeup" ? "daily" : "weekly") as
        | "daily"
        | "weekly",
      priority: route === "" ? 1 : route === "/shop" || route === "/makeup" ? 0.9 : 0.6,
    })),
    ...products.map((p) => ({
      url: `${siteUrl}/product?id=${p._id}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...blogs.map((b) => ({
      url: `${siteUrl}/blog/${toSlug(b.slug, b.title)}`,
      lastModified: b.updatedAt ? new Date(b.updatedAt) : new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...services.map((s) => ({
      url: `${siteUrl}/services/${toSlug(s.slug, s.title)}`,
      lastModified: s.updatedAt ? new Date(s.updatedAt) : new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
