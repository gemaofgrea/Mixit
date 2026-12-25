import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function UserAgreementPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-3xl mx-auto w-full px-4 md:px-8 pt-24 pb-32">
        <h1 className="font-cormorant font-normal text-4xl md:text-5xl tracking-wide mb-12 uppercase">USER AGREEMENT</h1>
        <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
          <p>Last Updated: December 2026</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">1. Acceptance of Terms</h2>
          <p>By accessing or purchasing from the MIVRA storefront, you agree to comply with these terms and all applicable consumer protection laws. If you do not agree, please discontinue use of the site.</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">2. Accounts &amp; Responsibilities</h2>
          <p>You are responsible for maintaining the confidentiality of your login credentials and for all activity conducted under your account. Notify our support team immediately if you suspect unauthorized access.</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">3. Reviews &amp; Submissions</h2>
          <p>Content submitted via product reviews, feedback forms, or support tickets must remain respectful, truthful, and free of unlawful material. MIVRA may moderate submissions that violate these guidelines.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
