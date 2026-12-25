import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-3xl mx-auto w-full px-4 md:px-8 pt-24 pb-32">
        <h1 className="font-cormorant font-normal text-4xl md:text-5xl tracking-wide mb-12 uppercase">PRIVACY POLICY</h1>
        <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
          <p>Last Updated: December 2026</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">1. Information We Collect</h2>
          <p>MIVRA collects contact and delivery information you voluntarily provide when creating an account, placing an order, booking a spa appointment, or subscribing to our newsletter—including your name, email address, phone number, and shipping address.</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">2. How We Use Your Data</h2>
          <p>Your information is used strictly to fulfill orders, verify account security via one-time passcodes, provide customer support, manage loyalty rewards, and send launch updates when you opt in. We never sell personal data to third parties.</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">3. Data Security &amp; Retention</h2>
          <p>Passwords are stored using salted cryptographic hashing and sessions are protected by HTTP-only cookies. You may request export or deletion of your account data at any time through our Contact page or your account support requests.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
