import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function LoyaltyTermsPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-3xl mx-auto w-full px-4 md:px-8 pt-24 pb-32">
        <h1 className="font-cormorant font-normal text-4xl md:text-5xl tracking-wide mb-12 uppercase">LOYALTY PROGRAM TERMS</h1>
        <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
          <p>Last Updated: December 2026</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">1. Membership &amp; Earning Points</h2>
          <p>Enrollment in The MIVRA Club is free. New members receive 50 welcome points upon activation and earn 1 point for every $1 spent on qualifying merchandise purchases.</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">2. Tiers &amp; Rewards</h2>
          <p>Members progress from Bronze (0–249 pts) to Silver (250–749 pts), Gold (750–1,499 pts), and VIP (1,500+ pts). Rewards unlock automatically based on your active points balance and have no cash value.</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">3. Adjustments &amp; Expiration</h2>
          <p>Points tied to cancelled or refunded orders are adjusted accordingly. MIVRA reserves the right to update reward tiers with advance notice to active club members.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
