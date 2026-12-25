"use client";

import { useState } from "react";
import { Check, Sparkles } from "lucide-react";

const categories = [
  { name: "Skincare Essentials", checked: true },
  { name: "Lip Gloss & Oils", checked: true },
  { name: "Hydrating Creams", checked: false },
  { name: "Organic Makeup", checked: false },
  { name: "Serum & Treatments", checked: false },
  { name: "Sunscreen Protect", checked: false },
];

export default function CategorySelector() {
  const [selectedCats, setSelectedCats] = useState(
    categories.map(c => c.checked)
  );

  const toggleCat = (index: number) => {
    const updated = [...selectedCats];
    updated[index] = !updated[index];
    setSelectedCats(updated);
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-xs space-y-4">
      <h3 className="text-lg font-extrabold text-[#1f2120] tracking-tight">
        Active Storefront Categories
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat, idx) => (
          <div
            key={cat.name}
            onClick={() => toggleCat(idx)}
            className={`flex items-center justify-between p-4.5 rounded-xl border transition-all cursor-pointer select-none ${
              selectedCats[idx]
                ? "bg-zinc-100/80 border-[#1f2120] text-[#1f2120] font-extrabold shadow-xs"
                : "bg-white border-zinc-200/80 text-zinc-600 font-semibold hover:bg-zinc-50 hover:border-zinc-300"
            }`}
          >
            <div className="flex items-center gap-3">
              <Sparkles className={`w-4 h-4 ${selectedCats[idx] ? "text-[#1f2120]" : "text-zinc-400"}`} />
              <span className="text-sm font-bold">{cat.name}</span>
            </div>
            <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
              selectedCats[idx]
                ? "bg-[#1f2120] border-[#1f2120] text-[#d4ff59]"
                : "border-zinc-300 bg-white"
            }`}>
              {selectedCats[idx] && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
