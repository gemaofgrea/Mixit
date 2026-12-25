"use client";

import { useEffect, useState, useMemo } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { MapPin, Phone, Search } from "lucide-react";
import { StoreLocation } from "@/lib/data";
import { apiRequest } from "@/lib/api";

export default function WhereToBuyPage() {
  const [stores, setStores] = useState<StoreLocation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>("");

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
        if (!active) return;
        const list = res?.data || [];
        const mapped: StoreLocation[] = list.map((item) => ({
          id: item._id,
          name: item.title,
          city: (item.data?.city || "").toUpperCase(),
          country: item.data?.country || "",
          address: item.data?.address || "",
          hours: item.data?.hours || "",
          phone: item.data?.phone || "",
          mapUrl: item.data?.mapUrl || "",
        }));
        setStores(mapped);
        if (mapped.length > 0) setSelectedId(mapped[0].id);
      })
      .catch(() => {
        if (active) setStores([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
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
            {isLoading ? (
              <p className="text-xs tracking-widest uppercase text-gray-400">Loading boutiques...</p>
            ) : filtered.length === 0 ? (
              <p className="text-sm text-gray-500">
                {stores.length === 0
                  ? "No store locations published yet. Add boutiques in Admin → Distributors → Store Locations."
                  : "No boutiques matched your search."}
              </p>
            ) : (
              filtered.map((store) => {
                const isActive = activeStore?.id === store.id;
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
                      {store.city}
                      {store.city && store.country ? " • " : ""}
                      {store.country}
                    </div>
                    <h3 className="font-cormorant font-normal text-2xl md:text-3xl mb-2 tracking-wide">
                      {store.name}
                    </h3>
                    {store.address && (
                      <div className="flex items-start gap-2.5 text-sm text-gray-600 mb-1">
                        <MapPin className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                        <span>{store.address}</span>
                      </div>
                    )}
                    {(store.phone || store.hours) && (
                      <div className="flex items-center gap-2.5 text-xs text-gray-500 ml-0.5 mt-1">
                        <Phone className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                        <span>
                          {store.phone}
                          {store.phone && store.hours ? " • " : ""}
                          {store.hours}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="w-full lg:w-1/2 h-[420px] lg:h-[680px] lg:sticky lg:top-24">
          <div className="w-full h-full bg-[#EAECEB] rounded-sm overflow-hidden border border-gray-200 shadow-sm flex flex-col">
            {activeStore?.mapUrl ? (
              <iframe
                key={activeStore.id}
                title={`Map of ${activeStore.name}`}
                src={activeStore.mapUrl}
                className="w-full flex-grow border-0"
                loading="lazy"
              />
            ) : (
              <div className="w-full flex-grow flex items-center justify-center text-xs tracking-widest uppercase text-gray-400 px-6 text-center">
                {activeStore ? "No map embed URL configured for this store." : "Select a store location to view on map"}
              </div>
            )}
            {activeStore && (
              <div className="bg-white px-5 py-3 flex items-center justify-between text-xs border-t border-gray-100">
                <span className="font-semibold tracking-wide">{activeStore.name}</span>
                <span className="text-gray-500">{activeStore.hours}</span>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
