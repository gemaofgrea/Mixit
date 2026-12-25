"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useState } from "react";
import { Check, Globe, TrendingUp, ShieldCheck } from "lucide-react";
import { contentApi } from "@/lib/api";

export default function DistributorPage() {
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [region, setRegion] = useState("Almaty");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await contentApi.submitDistributor({
        companyName: companyName.trim(),
        contactPerson: contactPerson.trim(),
        jobTitle: jobTitle.trim(),
        email: email.trim(),
        phone: phone.trim(),
        region,
        notes: notes.trim(),
      });
      setIsSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Could not submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F9F6] text-[#111111] flex flex-col">
      <Header />

      <div className="w-full max-w-6xl mx-auto px-4 md:px-8 pt-24 pb-24 flex flex-col lg:flex-row items-center gap-16">
        <div className="w-full lg:w-1/2">
          <h1 className="font-cormorant font-normal text-5xl md:text-6xl tracking-wide mb-8">
            KAZAKHSTAN<br />PARTNERSHIP
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed mb-8">
            MIVRA is expanding into Central Asia. We are looking for premier retail partners and distributors in Kazakhstan to bring our innovative natural cosmetics to a new market.
          </p>
          <button
            type="button"
            onClick={() => document.getElementById("partner-form")?.scrollIntoView({ behavior: "smooth" })}
            className="border border-black px-8 py-3 text-xs font-semibold tracking-widest hover:bg-black hover:text-white transition-colors cursor-pointer"
          >
            BECOME A PARTNER
          </button>
        </div>
        <div className="w-full lg:w-1/2 aspect-[4/3] rounded-sm overflow-hidden shadow-sm">
          <img
            src="https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=1000&q=80"
            alt="MIVRA retail partnership"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <main className="flex-grow w-full bg-white">
        <div className="bg-white py-24 w-full mb-12 border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-8">
            <h2 className="font-cormorant font-normal text-3xl md:text-4xl text-center mb-16 tracking-wide">
              WHY PARTNER WITH US
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-6 text-gray-800">
                  <ShieldCheck className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-sm mb-4 tracking-widest uppercase">Exclusive Rights</h3>
                <p className="text-xs text-gray-600 leading-relaxed max-w-xs">
                  Gain exclusive distribution rights in specific regions of Kazakhstan, ensuring a competitive edge.
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-6 text-gray-800">
                  <TrendingUp className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-sm mb-4 tracking-widest uppercase">High Margins</h3>
                <p className="text-xs text-gray-600 leading-relaxed max-w-xs">
                  Benefit from an attractive pricing structure designed to maximize partner profitability and sustainable growth.
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-6 text-gray-800">
                  <Globe className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-sm mb-4 tracking-widest uppercase">Marketing Support</h3>
                <p className="text-xs text-gray-600 leading-relaxed max-w-xs">
                  Receive full localized marketing materials, brand guidelines, and dedicated support for your campaigns.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div id="partner-form" className="max-w-3xl mx-auto px-8 pb-20 scroll-mt-32">
          <div className="text-center mb-12">
            <h2 className="font-cormorant font-normal text-3xl md:text-4xl mb-4 tracking-wide">
              BECOME A DISTRIBUTOR
            </h2>
            <p className="text-xs text-gray-500 uppercase tracking-widest">
              Leave your details and our partnership team will contact you
            </p>
          </div>

          {isSubmitted ? (
            <div className="bg-[#EAEFF3] p-12 rounded-sm text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm text-green-600">
                <Check className="w-8 h-8" strokeWidth={2} />
              </div>
              <h3 className="font-serif text-2xl mb-4">APPLICATION RECEIVED</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Thank you for your interest in partnering with MIVRA. Our regional director for Central Asia will review your application and contact you within 2 business days.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              {error && (
                <div className="md:col-span-2 bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 rounded-sm">
                  {error}
                </div>
              )}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">Company Name*</label>
                <input required type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Enter company name" className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">Contact Person*</label>
                <input required type="text" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} placeholder="Full name" className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">Job Title</label>
                <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g. Regional Director" className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">Email Address*</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="work@company.com" className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">Phone Number*</label>
                <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+7 (000) 000-00-00" className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black" />
              </div>
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">Target Region in Kazakhstan</label>
                <select value={region} onChange={(e) => setRegion(e.target.value)} className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black cursor-pointer uppercase tracking-widest text-gray-600">
                  <option>Almaty</option>
                  <option>Astana</option>
                  <option>Shymkent</option>
                  <option>Karaganda</option>
                  <option>Other / Nationwide</option>
                </select>
              </div>
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">Additional Information</label>
                <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black resize-none" placeholder="Tell us about your current distribution network..." />
              </div>
              <div className="md:col-span-2 mt-4 text-center">
                <button type="submit" disabled={submitting} className="bg-[#1D1D1D] text-white px-12 py-4 rounded-full text-[10px] font-semibold tracking-widest hover:bg-black transition-colors uppercase w-full md:w-auto cursor-pointer disabled:opacity-50">
                  {submitting ? "SUBMITTING..." : "SUBMIT APPLICATION"}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
