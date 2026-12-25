"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, useEffect } from "react";
import { Check } from "lucide-react";
import { contentApi, apiRequest } from "@/lib/api";
import { SpaService } from "@/lib/data";
import { useAuth } from "@/context/AuthContext";

function BookingForm() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const defaultService = searchParams.get("service") || "";

  const [services, setServices] = useState<SpaService[]>([]);
  const [servicesLoaded, setServicesLoaded] = useState(false);
  const [service, setService] = useState(defaultService);

  useEffect(() => {
    let active = true;
    apiRequest<{
      data?: Array<{ slug?: string; title: string; data?: { time?: string; price?: string; desc?: string } }>;
    }>("/content/cms/service")
      .then((res) => {
        if (!active) return;
        const list = res?.data || [];
        const mapped: SpaService[] = list.map((item) => ({
          slug: item.slug || item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""),
          title: item.title.toUpperCase(),
          desc: item.data?.desc || "",
          longDesc: item.data?.desc || "",
          time: item.data?.time || "60 MIN",
          price: item.data?.price || "FREE",
          priceNumeric: 0,
          color: "bg-[#F3EFEA]",
          image: "",
          highlights: [],
        }));
        setServices(mapped);
      })
      .catch(() => {
        if (active) setServices([]);
      })
      .finally(() => {
        if (active) setServicesLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFirstName((v) => v || user.firstName || "");
      setLastName((v) => v || user.lastName || "");
      setEmail((v) => v || user.email || "");
      setPhone((v) => v || user.phoneNo || "");
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!service || !firstName.trim() || !email.trim() || !phone.trim() || !date || !time) {
      setError("Please fill in all required fields.");
      return;
    }
    setIsSubmitting(true);
    try {
      await contentApi.submitBooking({
        service,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        date,
        time,
        notes: notes.trim(),
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Could not submit booking request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-10">
        <div className="w-14 h-14 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-6">
          <Check className="w-7 h-7" />
        </div>
        <h2 className="font-cormorant text-3xl mb-3">APPOINTMENT REQUESTED</h2>
        <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
          Thank you, {firstName}. Our studio team will confirm your{" "}
          <strong className="uppercase">{service.replace(/-/g, " ")}</strong> session for {date} ({time}) via{" "}
          {email}.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
      {error && (
        <div className="md:col-span-2 bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 rounded-sm">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-2 md:col-span-2">
        <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">
          Select Service*
        </label>
        <select
          required
          value={service}
          onChange={(e) => setService(e.target.value)}
          className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black cursor-pointer uppercase tracking-widest"
        >
          <option value="" disabled>
            {!servicesLoaded
              ? "Loading services..."
              : services.length === 0
              ? "No services available yet"
              : "Choose a service"}
          </option>
          {services.map((srv) => (
            <option key={srv.slug} value={srv.slug}>
              {srv.title} ({srv.time} — {srv.price})
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">First name*</label>
        <input
          type="text"
          required
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          placeholder="Enter first name"
          className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">Last name</label>
        <input
          type="text"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          placeholder="Enter last name"
          className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">Email address*</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter email"
          className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">Phone number*</label>
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+1 (555) 000-0000"
          className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">Preferred Date*</label>
        <input
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black uppercase tracking-widest"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">Preferred Time*</label>
        <select
          required
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black cursor-pointer uppercase tracking-widest"
        >
          <option value="" disabled>
            Choose a time
          </option>
          <option value="morning">Morning (09:00 - 12:00)</option>
          <option value="afternoon">Afternoon (12:00 - 16:00)</option>
          <option value="evening">Evening (16:00 - 19:00)</option>
        </select>
      </div>

      <div className="flex flex-col gap-2 md:col-span-2">
        <label className="text-xs font-semibold text-gray-700 uppercase tracking-widest">Notes (Optional)</label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Allergies, skin goals, or preferences..."
          className="w-full bg-transparent border border-gray-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-black resize-none"
        />
      </div>

      <div className="md:col-span-2 mt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-[#1D1D1D] text-white px-10 py-4 rounded-full text-[10px] font-semibold tracking-widest hover:bg-black transition-colors uppercase w-full cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? "CONFIRMING..." : "CONFIRM BOOKING"}
        </button>
      </div>
    </form>
  );
}

export default function BookAppointmentPage() {
  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow w-full max-w-3xl mx-auto px-8 pt-24 pb-32">
        <div className="text-center mb-16">
          <h1 className="font-cormorant font-normal text-4xl md:text-5xl mb-6 tracking-wide">
            BOOK AN APPOINTMENT
          </h1>
          <p className="text-[10px] text-gray-500 font-semibold tracking-widest uppercase">
            Secure your spot with our specialists
          </p>
        </div>

        <div className="bg-[#F8F9F8] p-8 md:p-12 rounded-sm shadow-sm border border-gray-100">
          <Suspense fallback={<div className="text-center text-xs tracking-widest uppercase py-10">Loading form...</div>}>
            <BookingForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
