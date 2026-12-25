"use client";

import { useEffect, useState, useMemo } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { MapPin, Phone, Search } from "lucide-react";
import { STORE_LOCATIONS, StoreLocation } from "@/lib/data";
import { apiRequest } from "@/lib/api";

export default function WhereToBuyPage() {
  const [stores, setStores] = useState<StoreLocation[]>(STORE_LOCATIONS);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(STORE_LOCATIONS[0].id);

  useEffect(() => {
    let active = true;
    apiRequest<{
      data?: Array<{
        _id: string;
        title: string;
        data?: { city?: string; country?: string; address?: string; hours?: string; phone?: string; mapUrl?: string };
      }>;
    }>("/content/cms/store")
      .then((res) => {
        if (active && res?.data && res.data.length > 0) {
          const mapped: StoreLocation[] = res.data.map((item) => ({
            id: item._id,
            name: item.title,
            city: (item.data?.city || "").toUpperCase(),
            country: item.data?.country || "",
            address: item.data?.address || "",
            hours: item.data?.hours || "10:00 AM - 7:00 PM",
            phone: item.data?.phone || "",
            mapUrl: item.data?.mapUrl || STORE_LOCATIONS[0].mapUrl,
          }));
          setStores([...mapped, ...STORE_LOCATIONS]);
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return stores;
    return stores.filter(
      (s) =>
        s.city.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.country.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q)
    );
  }, [query, stores]);

  const activeStore =
    filtered.find((s) => s.id === selectedId) || filtered[0] || stores[0];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-[1400px] mx-auto w-full px-4 md:px-8 pt-20 pb-24 flex flex-col lg:flex-row gap-12 lg:gap-16">
        <div className="w-full lg:w-1/2">
          <h1 className="font-cormorant font-normal text-5xl md:text-6xl mb-4 tracking-wide">
            OUR STORES
          </h1>
          <p className="text-[10px] font-semibold text-gray-500 tracking-widest uppercase mb-8">
            Find a boutique near you
          </p>

          <div className="flex items-center border-b border-gray-300 focus-within:border-black pb-2 mb-10 max-w-md">
            <Search className="w-4 h-4 text-gray-400 mr-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city, country, or boutique..."
              className="w-full bg-transparent text-xs tracking-wide outline-none"
            />
          </div>

          <div className="space-y-6">
            {filtered.length === 0 ? (
              <p className="text-sm text-gray-400">No boutiques matched your search.</p>
            ) : (
              filtered.map((store) => {
                const isActive = store.id === activeStore.id;
                return (
                  <button
                    key={store.id}
                    type="button"
                    onClick={() => setSelectedId(store.id)}
                    className={`w-full text-left flex flex-col border-b pb-6 pt-4 px-4 rounded-sm transition-colors cursor-pointer ${
                      isActive ? "bg-white border-black shadow-sm" : "border-gray-200 hover:bg-white/60"
                    }`}
                  >
                    <div className="text-[10px] font-semibold tracking-widest text-gray-400 mb-2 uppercase">
                      {store.city} &bull; {store.country}
                    </div>
                    <h3 className="font-cormorant font-normal text-2xl md:text-3xl mb-2 tracking-wide">
                      {store.name}
                    </h3>
                    <div className="flex items-start gap-2.5 text-sm text-gray-600 mb-1">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                      <span>{store.address}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-gray-500 ml-0.5 mt-1">
                      <Phone className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                      <span>{store.phone} &bull; {store.hours}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="w-full lg:w-1/2 h-[420px] lg:h-[680px] lg:sticky lg:top-24">
          <div className="w-full h-full bg-[#EAECEB] rounded-sm overflow-hidden border border-gray-200 shadow-sm flex flex-col">
            <iframe
              key={activeStore.id}
              title={`Map of ${activeStore.name}`}
              src={activeStore.mapUrl}
              className="w-full flex-grow border-0"
              loading="lazy"
            />
            <div className="bg-white px-5 py-3 flex items-center justify-between text-xs border-t border-gray-100">
              <span className="font-semibold tracking-wide">{activeStore.name}</span>
              <span className="text-gray-500">{activeStore.hours}</span>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
