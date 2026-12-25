import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SpaService } from "@/lib/data";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

async function findService(slug: string): Promise<SpaService | null> {
  try {
    const res = await fetch(`${API_BASE}/content/cms/service`, { cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    const list: Array<{
      slug?: string;
      title: string;
      data?: {
        time?: string;
        price?: string;
        desc?: string;
        longDesc?: string;
        image?: string;
        color?: string;
        highlights?: string[] | string;
      };
    }> = json?.data || [];

    const match = list.find(
      (item) =>
        (item.slug || item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "")) === slug
    );
    if (!match) return null;

    const rawHighlights = match.data?.highlights;
    const highlights = Array.isArray(rawHighlights)
      ? rawHighlights.filter(Boolean)
      : typeof rawHighlights === "string"
      ? rawHighlights
          .split(/\n+/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    return {
      slug,
      title: match.title.toUpperCase(),
      desc: match.data?.desc || "",
      longDesc: match.data?.longDesc || match.data?.desc || "",
      time: match.data?.time || "60 MIN",
      price: match.data?.price || "FREE",
      priceNumeric: Number(String(match.data?.price || "0").replace(/[^\d.]/g, "")) || 0,
      color: match.data?.color || "bg-[#F3EFEA]",
      image: match.data?.image || "",
      highlights,
    };
  } catch {
    return null;
  }
}

export default async function ServiceDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await findService(slug);

  if (!service) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-[800px] mx-auto w-full px-8 pt-20 pb-24">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-gray-500 hover:text-black transition-colors mb-14"
        >
          <ArrowLeft className="w-4 h-4" />
          BACK TO SERVICES
        </Link>

        <h1 className="font-cormorant font-normal text-4xl md:text-6xl mb-8">{service.title}</h1>

        {service.image && (
          <div className="w-full aspect-[2/1] bg-[#F5F5F5] rounded-sm mb-12 overflow-hidden">
            <img src={service.image} className="w-full h-full object-cover" alt={service.title} />
          </div>
        )}

        <div className="max-w-none text-gray-600 mb-16">
          <p className="text-lg text-[#111111] font-medium mb-6 leading-relaxed">{service.desc}</p>
          {service.longDesc && service.longDesc !== service.desc && (
            <p className="leading-relaxed text-sm md:text-base">{service.longDesc}</p>
          )}
          {service.highlights.length > 0 && (
            <ul className="mt-10 space-y-4 text-xs font-semibold tracking-widest uppercase">
              {service.highlights.map((item) => (
                <li key={item} className="flex items-center gap-4">
                  <span className="w-1.5 h-1.5 bg-black rounded-full" />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-gray-200 pt-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-xs font-semibold tracking-widest uppercase text-gray-500">
            {service.price === "FREE" ? "COMPLIMENTARY" : `STARTING FROM ${service.price}`} &bull;{" "}
            {service.time}
          </div>
          <Link
            href={`/book?service=${service.slug}`}
            className="bg-[#1D1D1D] text-white px-10 py-3.5 rounded-full text-[10px] font-semibold tracking-widest hover:bg-black transition-colors uppercase w-full sm:w-auto text-center"
          >
            BOOK APPOINTMENT
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
