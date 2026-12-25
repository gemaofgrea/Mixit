"use client";

import { Check, TrendingUp } from "lucide-react";

export default function StepperHeader() {
  return (
    <div className="bg-white rounded-2xl p-6 border border-[#e4e7ec] shadow-sm">
      <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 mb-3">
        <span>Overview Step 2</span>
        <span>75% Optimization</span>
      </div>
      <div className="relative flex items-center justify-between max-w-2xl mx-auto py-2">
        {/* Progress line */}
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-zinc-200 -translate-y-1/2 z-0" />
        <div className="absolute top-1/2 left-0 w-3/4 h-0.5 bg-[#121314] -translate-y-1/2 z-0" />

        {/* Steps */}
        <div className="relative z-10 w-7 h-7 rounded-full bg-[#121314] text-white flex items-center justify-center text-xs font-bold shadow">
          <Check className="w-4 h-4 text-[#d4ff59]" />
        </div>
        <div className="relative z-10 w-7 h-7 rounded-full bg-[#121314] text-white flex items-center justify-center text-xs font-bold ring-4 ring-white shadow">
          2
        </div>
        <div className="relative z-10 w-7 h-7 rounded-full bg-white border-2 border-zinc-300 text-zinc-400 flex items-center justify-center text-xs font-bold">
          3
        </div>
        <div className="relative z-10 w-7 h-7 rounded-full bg-white border-2 border-zinc-300 text-zinc-400 flex items-center justify-center text-xs font-bold">
          4
        </div>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-zinc-900 tracking-tight">
            About This Overview
          </h1>
          <p className="text-sm text-zinc-500 font-medium mt-0.5">
            Manage store health, key revenue metrics and performance targets.
          </p>
        </div>
        <button className="flex items-center gap-2 bg-[#d4ff59] text-[#121314] px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-[#c3f542] shadow-sm transition-all self-start sm:self-auto">
          <TrendingUp className="w-4 h-4" />
          Download Report
        </button>
      </div>
    </div>
  );
}
