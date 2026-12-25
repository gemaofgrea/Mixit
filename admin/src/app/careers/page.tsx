"use client";

import { useState } from "react";
import SubmissionsView from "@/components/SubmissionsView";
import CmsManager from "@/components/CmsManager";

export default function CareersPage() {
  const [tab, setTab] = useState<"applications" | "jobs">("applications");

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
          Applications
        </button>
        <button
          type="button"
          onClick={() => setTab("jobs")}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            tab === "jobs" ? "bg-[#d4ff59] text-[#1f2120]" : "bg-white border border-zinc-200 text-zinc-600"
          }`}
        >
          Job Postings (/careers)
        </button>
      </div>

      {tab === "applications" ? (
        <SubmissionsView
          title="Careers & Applications"
          subtitle="Candidate applications submitted via /careers."
          types={["career"]}
          emptyText="No job applications received yet."
        />
      ) : (
        <CmsManager
          kind="job"
          title="Open Job Postings"
          subtitle="Publish open roles displayed live on /careers."
          titleLabel="Role Title"
          fields={[
            { key: "dept", label: "Department", placeholder: "LABORATORY, DESIGN, SALES" },
            { key: "loc", label: "Location", placeholder: "New York, NY or Remote" },
            { key: "type", label: "Employment Type", placeholder: "Full-Time" },
            { key: "summary", label: "Summary", multiline: true },
            { key: "requirements", label: "Requirements (one per line)", multiline: true },
          ]}
        />
      )}
    </div>
  );
}
