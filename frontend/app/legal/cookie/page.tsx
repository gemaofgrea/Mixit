import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function CookiePolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-3xl mx-auto w-full px-4 md:px-8 pt-24 pb-32">
        <h1 className="font-cormorant font-normal text-4xl md:text-5xl tracking-wide mb-12 uppercase">COOKIE POLICY</h1>
        <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
          <p>Last Updated: December 2026</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">1. Essential Cookies</h2>
          <p>We use essential session cookies to keep you signed in securely, preserve your checkout progress, and protect forms against unauthorized requests. These cookies are required for the storefront to function.</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">2. Local Preferences</h2>
          <p>Browser local storage is used to keep your shopping bag and guest wishlist intact between visits, plus optional preferences such as your selected currency.</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">3. Managing Cookies</h2>
          <p>You can clear or block cookies at any time in your browser settings. Note that disabling essential cookies will prevent sign-in and order placement.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
