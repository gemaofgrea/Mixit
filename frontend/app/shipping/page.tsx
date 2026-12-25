"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useStoreSettings } from "@/context/StoreSettingsContext";
import { useCurrency } from "@/context/CurrencyContext";

export default function ShippingPage() {
  const { settings } = useStoreSettings();
  const { formatPrice } = useCurrency();

  const methods = [
    settings.enableCard && "Debit/Credit Cards (Visa, MasterCard, American Express)",
    settings.enableUpi && "UPI",
    settings.enableCod && "Cash on Delivery (COD)",
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-4xl mx-auto w-full px-4 md:px-8 pt-24 pb-32">
        <h1 className="font-cormorant font-normal text-5xl md:text-6xl tracking-wide text-center mb-16">
          SHIPPING &amp; PAYMENT
        </h1>

        <div className="bg-white p-8 md:p-16 rounded-sm shadow-sm border border-gray-100">
          <h2 className="font-serif text-3xl mb-6 tracking-wide">SHIPPING OPTIONS</h2>
          <p className="text-sm text-gray-600 leading-relaxed mb-8">
            We partner with premium couriers to ensure your MIVRA products arrive safely and promptly. Standard shipping is complimentary on orders over{" "}
            {formatPrice(settings.freeShippingThreshold)}.
          </p>

          <div className="space-y-6 mb-16">
            <div className="flex flex-col md:flex-row justify-between border-b border-gray-200 pb-4">
              <span className="text-sm font-semibold tracking-widest uppercase">Standard Delivery</span>
              <span className="text-sm text-gray-500 mt-2 md:mt-0">
                3–5 Business Days — {formatPrice(settings.standardShippingFee)} (Free over {formatPrice(settings.freeShippingThreshold)})
              </span>
            </div>
            <div className="flex flex-col md:flex-row justify-between border-b border-gray-200 pb-4">
              <span className="text-sm font-semibold tracking-widest uppercase">Express Delivery</span>
              <span className="text-sm text-gray-500 mt-2 md:mt-0">
                1–2 Business Days — {formatPrice(settings.expressShippingFee)}
              </span>
            </div>
            <div className="flex flex-col md:flex-row justify-between border-b border-gray-200 pb-4">
              <span className="text-sm font-semibold tracking-widest uppercase">International</span>
              <span className="text-sm text-gray-500 mt-2 md:mt-0">7–14 Business Days — Calculated at checkout</span>
            </div>
          </div>

          <h2 className="font-serif text-3xl mb-6 tracking-wide">PAYMENT METHODS</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            {methods.length > 0
              ? `We accept ${methods.join(", ")}.`
              : "Payment options are currently being updated."}
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
