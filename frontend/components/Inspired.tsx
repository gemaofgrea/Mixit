import Link from "next/link";

export default function Inspired() {
  return (
    <section className="w-full bg-[#f7fdf3] py-20 px-4 text-center overflow-hidden">
      <div className="max-w-[1200px] mx-auto">

        {/* Subtitle */}
        <p className="text-[10px] md:text-[10px] font-medium tracking-[0.25em] text-[#999999] mb-8 uppercase">
          For 12 years, we have been perfecting innovative cosmetic products
        </p>

        {/* Main Heading */}
        <div className="font-cormorant font-normal text-[1.25rem] sm:text-[1.75rem] md:text-4xl lg:text-[3rem] text-[#1a1a1a] mx-auto w-full flex flex-col items-center tracking-tighter">

          {/* Top Line */}
          <div className="flex items-center justify-center whitespace-normal sm:whitespace-nowrap flex-wrap sm:flex-nowrap">
            {/* Floating Tube */}
            <div className="relative inline-block w-8 h-16 md:w-10 md:h-20 -mr-2 md:-mr-3 -mt-2 md:-mt-4 align-middle transform -rotate-[45deg] mix-blend-multiply drop-shadow-sm">
              <img src="/cosmetic_tube.png" alt="Cosmetic tube" className="w-full h-full object-contain" />
            </div>

            <span>WE ARE INSPIRED BY WOMEN WHO</span>
          </div>

          {/* Bottom Line with Inline Image */}
          <div className="flex items-center  justify-center whitespace-normal sm:whitespace-nowrap flex-wrap sm:flex-nowrap mt-1 md:mt-2">
            <span>
              CH<span className="tracking-[-0.15em]">OO</span>SE THEIR
            </span>

            {/* Inline Pill Image */}
            <span className="inline-block align-middle w-[60px] h-[20px] md:w-[100px] md:h-[36px] rounded-full mx-4  overflow-hidden shadow-sm relative shrink-0">
              <img src="/woman_applying_cream.png" alt="Woman applying cream" className="absolute inset-0 w-full h-full object-cover object-center" />
            </span>

            <span>OWN PATH</span>
          </div>

        </div>

        {/* Action Link */}
        <div className="mt-4 md:mt-8">
          <Link
            href="/brand"
            className="inline-block text-[10px] md:text-[11px] font-semibold tracking-[0.15em] text-[#333333] border-b-[1px] border-[#333333] pb-[2px] hover:text-black hover:border-black transition-colors uppercase"
          >
            Learn More
          </Link>
        </div>
      </div>
    </section>
  );
}
