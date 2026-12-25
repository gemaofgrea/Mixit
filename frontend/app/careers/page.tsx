"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ArrowRight, X, Check } from "lucide-react";
import { CareerJob } from "@/lib/data";
import { contentApi, apiRequest } from "@/lib/api";

export default function CareersPage() {
  const [jobs, setJobs] = useState<CareerJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<CareerJob | null>(null);

  useEffect(() => {
    let active = true;
    apiRequest<{
      data?: Array<{
        _id: string;
        slug?: string;
        title: string;
        data?: { dept?: string; loc?: string; type?: string; summary?: string; requirements?: string };
      }>;
    }>("/content/cms/job")
      .then((res) => {
        if (!active) return;
        const list = res?.data || [];
        const mapped: CareerJob[] = list.map((item) => ({
          id: item._id,
          title: item.title,
          dept: (item.data?.dept || "TEAM").toUpperCase(),
          loc: item.data?.loc || "Remote",
          type: item.data?.type || "Full-Time",
          summary: item.data?.summary || "",
          requirements: (item.data?.requirements || "")
            .split(/\n+/)
            .map((s) => s.trim())
            .filter(Boolean),
        }));
        setJobs(mapped);
      })
      .catch(() => {
        if (active) setJobs([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [portfolio, setPortfolio] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openJob = (job: CareerJob) => {
    setSelectedJob(job);
    setSubmitted(false);
    setError(null);
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    setError(null);
    setSubmitting(true);
    try {
      await contentApi.applyCareer({
        jobTitle: selectedJob.title,
        name: name.trim(),
        email: email.trim(),
        portfolio: portfolio.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
      setName("");
      setEmail("");
      setPortfolio("");
      setMessage("");
    } catch (err: any) {
      setError(err.message || "Could not submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-5xl mx-auto w-full px-4 md:px-8 pt-24 pb-32">
        <h1 className="font-cormorant font-normal text-5xl md:text-6xl tracking-wide mb-4">
          CAREERS AT MIVRA
        </h1>
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-14">
          Join our team of chemists, designers, and hospitality specialists
        </p>

        <div className="space-y-6">
          {isLoading ? (
            <div className="text-center py-16 text-xs tracking-widest uppercase text-gray-400">
              Loading open positions...
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-16 border border-gray-200 rounded-sm">
              <p className="text-sm text-gray-500">
                No open positions posted right now. Check back soon or add roles in Admin → Careers.
              </p>
            </div>
          ) : (
            jobs.map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => openJob(job)}
                className="w-full text-left border border-gray-200 p-8 flex flex-col md:flex-row justify-between items-start md:items-center group hover:border-black transition-colors cursor-pointer"
              >
                <div>
                  <div className="flex flex-wrap gap-4 mb-3">
                    <span className="text-[10px] font-semibold tracking-widest uppercase text-gray-500">
                      {job.dept}
                    </span>
                    <span className="text-[10px] tracking-widest text-gray-400">
                      {job.loc} &bull; {job.type}
                    </span>
                  </div>
                  <h2 className="font-cormorant text-3xl group-hover:text-gray-600">{job.title}</h2>
                  <p className="text-sm text-gray-500 mt-2 max-w-xl">{job.summary}</p>
                </div>
                <ArrowRight
                  className="w-5 h-5 text-gray-300 group-hover:text-black mt-4 md:mt-0 transition-colors shrink-0"
                  strokeWidth={1}
                />
              </button>
            ))
          )}
        </div>
      </main>

      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSelectedJob(null)} />
          <div className="relative bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-sm shadow-2xl p-8">
            <div className="flex items-start justify-between mb-4 gap-4">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400">
                  {selectedJob.dept} &bull; {selectedJob.loc}
                </span>
                <h2 className="font-cormorant text-3xl mt-1">{selectedJob.title}</h2>
              </div>
              <button type="button" onClick={() => setSelectedJob(null)} className="cursor-pointer p-1">
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <p className="text-sm text-gray-600 mb-4">{selectedJob.summary}</p>
            {selectedJob.requirements.length > 0 && (
              <ul className="list-disc pl-5 text-xs text-gray-600 space-y-1.5 mb-8">
                {selectedJob.requirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            )}

            {submitted ? (
              <div className="bg-[#F6F9F6] border border-emerald-200 p-6 rounded-sm text-center">
                <Check className="w-7 h-7 mx-auto text-emerald-700 mb-3" />
                <p className="text-sm font-medium">Application submitted! Our talent team will be in touch.</p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4 border-t border-gray-100 pt-6">
                <h3 className="text-[10px] font-bold tracking-widest uppercase">Apply Now</h3>
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-sm">
                    {error}
                  </div>
                )}
                <input required type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name*" className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-black" />
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address*" className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-black" />
                <input type="url" value={portfolio} onChange={(e) => setPortfolio(e.target.value)} placeholder="LinkedIn / Portfolio URL (optional)" className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-black" />
                <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Why are you excited about MIVRA?" className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-black resize-none" />
                <button type="submit" disabled={submitting} className="w-full bg-[#1D1D1D] text-white py-3.5 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-black cursor-pointer disabled:opacity-50">
                  {submitting ? "SUBMITTING..." : "SUBMIT APPLICATION"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
