import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function OfferPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-3xl mx-auto w-full px-4 md:px-8 pt-24 pb-32">
        <h1 className="font-cormorant font-normal text-4xl md:text-5xl tracking-wide mb-12 uppercase">PUBLIC OFFER</h1>
        <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
          <p>Last Updated: December 2026</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">1. Product Pricing &amp; Availability</h2>
          <p>All product prices are displayed in USD unless otherwise noted and remain subject to change prior to order confirmation. Promotions and discount codes apply only to eligible items and cannot be combined unless explicitly stated.</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">2. Order Fulfillment &amp; Cancellation</h2>
          <p>An order is formed once confirmed through checkout. Orders in pending, confirmed, or processing status may be cancelled directly from your Account Orders page prior to dispatch.</p>
          <h2 className="text-black font-semibold text-xs tracking-widest uppercase mt-8 mb-3">3. Returns &amp; Refunds</h2>
          <p>Unused items in original packaging may be returned within 30 days of delivery. Refunds are issued back to the original payment method within 5–7 business days of inspection.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
