import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function BrandPage() {
  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col">
      <Header />
      <main className="flex-grow max-w-[1400px] mx-auto w-full px-4 md:px-8 pt-24 pb-24">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-24">
          <p className="text-[10px] md:text-[11px] font-medium tracking-[0.2em] text-gray-400 mb-8 uppercase">
            Our Philosophy
          </p>
          <h1 className="font-cormorant font-normal text-4xl md:text-6xl lg:text-[4.5rem] leading-[1.2] mb-10 tracking-wide">
            NATURE MEETS <br />
            <span className="italic font-light">Innovation</span>
          </h1>
          <p className="text-sm md:text-base text-gray-600 leading-relaxed font-medium">
            For over 12 years, we have been crafting cosmetics that respect both your skin and the environment. Every product is a testament to our dedication to clean, effective, and ethical beauty.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center mb-24">
          <div className="w-full aspect-[4/3] rounded-sm shadow-sm overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=1000&q=80"
              alt="MIVRA formulation laboratory"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="px-4 md:px-8">
            <h2 className="font-cormorant font-normal text-3xl md:text-4xl mb-6 tracking-wide">
              PURE INGREDIENTS
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed mb-6">
              We source only the finest raw materials, ensuring that every drop of extract, oil, and active ingredient delivers maximum efficacy. Our transparent formulas are free from harsh chemicals, leaving only what truly benefits your skin.
            </p>
            <div className="w-16 h-[1px] bg-black mt-8" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center">
          <div className="w-full aspect-[3/4] md:aspect-square rounded-sm shadow-sm overflow-hidden md:order-last">
            <img
              src="https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=80"
              alt="Cruelty-free botanical skincare"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="px-4 md:px-8 md:order-first">
            <h2 className="font-cormorant font-normal text-3xl md:text-4xl mb-6 tracking-wide">
              CRUELTY-FREE PLEDGE
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed mb-6">
              Beauty should never come at the cost of another living being. We are proudly certified cruelty-free and vegan across our entire range. Our commitment extends to sustainable packaging and ethical sourcing practices worldwide.
            </p>
            <div className="w-16 h-[1px] bg-black mt-8" />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
