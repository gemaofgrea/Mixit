"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Star, Gift, Crown, Percent, Check } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { contentApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useStoreSettings } from "@/context/StoreSettingsContext";

export default function LoyaltyPage() {
  const { user, refreshUser } = useAuth();
  const { settings } = useStoreSettings();
  const [isJoining, setIsJoining] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [dob, setDob] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pointsAwarded, setPointsAwarded] = useState<number>(user?.loyaltyPoints ?? 50);

  useEffect(() => {
    if (user) {
      setName((v) => v || `${user.firstName || ""} ${user.lastName || ""}`.trim());
      setEmail((v) => v || user.email || "");
      setPointsAwarded(user.loyaltyPoints ?? 0);
      if (user.isLoyaltyMember) setIsSubmitted(true);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await contentApi.joinLoyalty({
        name: name.trim(),
        email: email.trim(),
        dateOfBirth: dob || undefined,
      });
      setPointsAwarded(res.points);
      setIsSubmitted(true);
      if (user) await refreshUser();
    } catch (err: any) {
      setError(err.message || "Could not join the club right now.");
    } finally {
      setSubmitting(false);
    }
  };

  const currentPoints = user?.isLoyaltyMember ? user.loyaltyPoints ?? pointsAwarded : pointsAwarded;
  const tier =
    currentPoints >= 1500 ? "VIP" : currentPoints >= 750 ? "Gold" : currentPoints >= 250 ? "Silver" : "Bronze";
  const nextThreshold =
    tier === "Bronze" ? 250 : tier === "Silver" ? 750 : tier === "Gold" ? 1500 : 1500;
  const progress = Math.min(100, Math.round((currentPoints / nextThreshold) * 100));

  const rewards = [
    { title: "$10 Off Voucher", pts: 200, desc: "Valid on orders over $40" },
    { title: "Free Express Shipping", pts: 350, desc: "Redeem on any upcoming order" },
    { title: "Full-Size Mousse Blush", pts: 600, desc: "Choose your preferred shade" },
  ];

  return (
    <div className="min-h-screen bg-[#111111] text-white flex flex-col">
      <div className="invert text-black">
        <Header />
      </div>

      <main className="flex-grow max-w-5xl mx-auto w-full px-4 md:px-8 pt-20 pb-32 flex flex-col items-center text-center">
        <Star className="w-12 h-12 mb-8 text-[#E8DCC8]" />
        <h1 className="font-cormorant font-normal text-5xl md:text-7xl tracking-wide mb-6">
          THE MIVRA CLUB
        </h1>
        <p className="text-gray-400 max-w-lg mb-12">
          Join our exclusive loyalty program to earn points on every purchase, unlock early access to launches, and receive VIP birthday gifts.
        </p>

        {!isJoining && !isSubmitted && (
          <button
            type="button"
            onClick={() => setIsJoining(true)}
            className="bg-white text-black px-12 py-4 rounded-full text-[10px] font-semibold tracking-widest hover:bg-gray-200 transition-colors uppercase shadow-xl cursor-pointer"
          >
            JOIN FOR FREE
          </button>
        )}

        {isJoining && !isSubmitted && (
          <div className="w-full max-w-md bg-[#1A1A1A] p-10 rounded-sm border border-gray-800 text-left mt-4">
            <h3 className="font-cormorant font-normal text-2xl mb-2 text-white">JOIN THE CLUB</h3>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-6">
              Start earning points today
            </p>
            {error && (
              <div className="mb-4 bg-red-900/40 border border-red-700 text-red-200 text-xs px-3 py-2 rounded-sm">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name*"
                className="w-full bg-[#111111] border border-gray-800 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-white text-white"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address*"
                className="w-full bg-[#111111] border border-gray-800 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-white text-white"
              />
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full bg-[#111111] border border-gray-800 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-white text-white [color-scheme:dark]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-white text-black px-8 py-4 rounded-full text-[10px] font-semibold tracking-widest hover:bg-gray-200 uppercase w-full mt-2 cursor-pointer disabled:opacity-50"
              >
                {submitting ? "JOINING..." : `ACTIVATE MEMBERSHIP (+${settings.loyaltySignupBonus} PTS)`}
              </button>
            </form>
          </div>
        )}

        {isSubmitted && (
          <div className="w-full max-w-xl bg-[#1A1A1A] p-10 rounded-sm text-center border border-gray-800 mt-4">
            <div className="w-14 h-14 bg-[#111111] rounded-full flex items-center justify-center mx-auto mb-5 text-[#E8DCC8]">
              <Check className="w-7 h-7" strokeWidth={2} />
            </div>
            <h3 className="font-cormorant text-3xl mb-2 text-white">
              {tier.toUpperCase()} MEMBER
            </h3>
            <p className="text-sm text-gray-400 mb-6">
              Current balance: <strong className="text-white">{currentPoints} pts</strong>
            </p>
            <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden mb-3">
              <div className="h-full bg-[#E8DCC8] transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-6">
              {tier === "VIP"
                ? "Top tier unlocked!"
                : `${Math.max(0, nextThreshold - currentPoints)} pts to next tier`}
            </p>
            <Link
              href="/account"
              className="inline-block border-b border-white pb-1 text-[10px] font-semibold tracking-widest uppercase hover:text-gray-400 transition-colors"
            >
              GO TO DASHBOARD
            </Link>
          </div>
        )}

        {/* Rewards Catalog */}
        <div className="w-full mt-24 border-t border-gray-800 pt-16">
          <h2 className="font-cormorant text-3xl md:text-4xl mb-12 text-white">REWARDS CATALOG</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {rewards.map((r) => {
              const unlocked = currentPoints >= r.pts;
              return (
                <div key={r.title} className="bg-[#1A1A1A] border border-gray-800 p-6 rounded-sm flex flex-col">
                  <span className="text-[10px] font-bold tracking-widest text-[#E8DCC8] mb-2">
                    {r.pts} PTS
                  </span>
                  <h3 className="font-cormorant text-2xl text-white mb-2">{r.title}</h3>
                  <p className="text-xs text-gray-400 mb-6">{r.desc}</p>
                  <span
                    className={`mt-auto text-[10px] font-bold tracking-widest uppercase ${
                      unlocked ? "text-emerald-400" : "text-gray-500"
                    }`}
                  >
                    {unlocked ? "Unlocked" : `${r.pts - currentPoints} pts away`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Benefits Grid */}
        <div className="w-full mt-24 border-t border-gray-800 pt-16">
          <h2 className="font-cormorant font-normal text-3xl md:text-4xl text-center mb-16 tracking-wide text-white">
            CLUB MEMBER BENEFITS
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-[#1A1A1A] rounded-full flex items-center justify-center mb-6 border border-gray-800">
                <Percent className="w-6 h-6 text-[#E8DCC8]" strokeWidth={1.5} />
              </div>
              <h3 className="font-semibold text-sm mb-3 tracking-widest uppercase text-white">Earn &amp; Redeem</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Earn {settings.pointsPerDollarEarned} point{settings.pointsPerDollarEarned === 1 ? "" : "s"} for every $1 spent. Redeem {settings.pointsPerDollarRedeemed} points for $1 off orders and exclusive rewards.
              </p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-[#1A1A1A] rounded-full flex items-center justify-center mb-6 border border-gray-800">
                <Gift className="w-6 h-6 text-[#E8DCC8]" strokeWidth={1.5} />
              </div>
              <h3 className="font-semibold text-sm mb-3 tracking-widest uppercase text-white">Birthday Gifts</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Celebrate your special day with a complimentary premium beauty box curated just for you.
              </p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-[#1A1A1A] rounded-full flex items-center justify-center mb-6 border border-gray-800">
                <Crown className="w-6 h-6 text-[#E8DCC8]" strokeWidth={1.5} />
              </div>
              <h3 className="font-semibold text-sm mb-3 tracking-widest uppercase text-white">VIP Access</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Get early access to our biggest sales, new product launches, and exclusive member-only events.
              </p>
            </div>
          </div>
        </div>
      </main>

      <div className="invert text-black">
        <Footer />
      </div>
    </div>
  );
}
