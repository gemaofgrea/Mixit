import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = [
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

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/shop" || route === "/makeup" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/shop" || route === "/makeup" ? 0.9 : 0.6,
  }));
}

