import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#EDF7E3] text-[#111111] flex flex-col">
      <Header />
      
      <main className="flex-grow flex flex-col items-center justify-center px-4 pb-32 relative">
        {/* Large 404 Number */}
        <div className="flex items-center justify-center -mt-10">
          <span className="text-[12rem] md:text-[20rem] lg:text-[28rem] font-serif leading-none tracking-tight">4</span>
          
          <div className="relative mx-4 md:mx-8">
            <span className="text-[12rem] md:text-[20rem] lg:text-[28rem] font-serif leading-none tracking-tight">0</span>
            {/* Tube Image masking the 0 */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 md:w-24 lg:w-32 z-10 flex flex-col items-center">
              <img 
                src="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=150" 
                alt="Cosmetic tube" 
                className="w-full object-cover mix-blend-darken filter drop-shadow-xl"
              />
            </div>
          </div>
          
          <span className="text-[12rem] md:text-[20rem] lg:text-[28rem] font-serif leading-none tracking-tight">4</span>
        </div>

        {/* Text */}
        <h1 className="font-serif text-3xl md:text-5xl mt-8 mb-6">PAGE NOT FOUND</h1>
        
        {/* Link */}
        <Link 
          href="/" 
          className="text-xs font-semibold tracking-widest uppercase border-b border-black pb-1 hover:text-gray-600 hover:border-gray-600 transition-colors"
        >
          GO TO MAIN PAGE
        </Link>
      </main>
      <Footer />
    </div>
  );
}
