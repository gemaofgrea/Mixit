"use client";

import { useState } from "react";
import SubmissionsView from "@/components/SubmissionsView";
import CmsManager from "@/components/CmsManager";

export default function DistributorsPage() {
  const [tab, setTab] = useState<"applications" | "stores">("applications");

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("applications")}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            tab === "applications" ? "bg-[#d4ff59] text-[#1f2120]" : "bg-white border border-zinc-200 text-zinc-600"
          }`}
        >
          Partner Applications
        </button>
        <button
          type="button"
          onClick={() => setTab("stores")}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            tab === "stores" ? "bg-[#d4ff59] text-[#1f2120]" : "bg-white border border-zinc-200 text-zinc-600"
          }`}
        >
          Store Locations (/where-to-buy)
        </button>
      </div>

      {tab === "applications" ? (
        <SubmissionsView
          title="Distributors & Partnerships"
          subtitle="Live partnership applications submitted from the storefront."
          types={["distributor"]}
          emptyText="No distributor applications received yet."
        />
      ) : (
        <CmsManager
          kind="store"
          title="Store Locations"
          subtitle="Manage boutique stores displayed on /where-to-buy."
          titleLabel="Store Name"
          fields={[
            { key: "city", label: "City", placeholder: "NEW YORK" },
            { key: "country", label: "Country", placeholder: "United States" },
            { key: "address", label: "Address" },
            { key: "phone", label: "Phone" },
            { key: "hours", label: "Opening Hours", placeholder: "10:00 AM - 7:00 PM" },
            { key: "mapUrl", label: "OpenStreetMap Embed URL", placeholder: "https://www.openstreetmap.org/export/embed.html?..." },
          ]}
        />
      )}
    </div>
  );
}
