import { ArrowRight } from 'lucide-react';
import { LUXURY_HERO_IMAGE } from '../data/catalog';

interface LuxuryHeroProps {
  onShopCollection: () => void;
  onExploreMore: () => void;
}

export function LuxuryHero({ onShopCollection, onExploreMore }: LuxuryHeroProps) {
  return (
    <section
      id="hero"
      aria-label="FurniSpot প্রিমিয়াম ফার্নিচার শোকেস"
      className="relative w-full min-h-[78vh] sm:min-h-[86vh] max-h-[960px] flex flex-col justify-between overflow-hidden bg-[#1F1D1A]"
    >
      {/* Full-bleed luxury furniture photography */}
      <img
        src={LUXURY_HERO_IMAGE}
        alt="FurniSpot luxury architectural dining room"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01] transition-transform duration-1000 ease-out"
      />

      {/* Refined contrast scrim keeping beige/brown warmth and crystal-clear Bengali text */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#171614]/85 via-[#171614]/52 to-[#171614]/15"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#171614]/70 via-transparent to-[#171614]/25"
        aria-hidden="true"
      />

      {/* Main editorial Bengali headline block */}
      <div className="relative z-10 flex-1 flex items-center">
        <div className="w-full max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 py-16 sm:py-28">
          <div className="max-w-2xl space-y-5 sm:space-y-7 animate-fade-up">
            <p className="font-bn text-[13px] sm:text-sm font-medium tracking-[0.04em] text-[#E8DAC2]">
              উত্তরা, ঢাকা • সারা বাংলাদেশে ডেলিভারি
            </p>

            <h1 className="font-bn-serif text-[clamp(2.2rem,5.4vw,4.35rem)] font-semibold leading-[1.28] sm:leading-[1.22] tracking-[-0.01em] text-[#FFFFFF] drop-shadow-[0_2px_18px_rgba(0,0,0,0.28)]">
              আপনার স্বপ্নের ঘর, সাজুক আপন মনের মতো।
            </h1>

            <p className="font-bn text-[15px] sm:text-[17px] leading-[1.78] sm:leading-[1.82] text-[#F2EDE4] max-w-[48ch]">
              রুচিশীল ডিজাইন, উন্নতমানের ফার্নিচার আর নান্দনিকতায় আপনার ঘর হয়ে উঠুক আরও সুন্দর ও আরামদায়ক।
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2 sm:pt-3">
              <button
                type="button"
                onClick={onShopCollection}
                className="font-bn group h-12 sm:h-[52px] px-7 sm:px-8 bg-[#FAF8F4] text-[#171614] text-sm sm:text-[15px] font-semibold tracking-[0.02em] inline-flex items-center gap-2.5 hover:bg-[#E8DAC2] transition-colors whitespace-nowrap shadow-[0_6px_24px_rgba(0,0,0,0.22)]"
              >
                <span>পণ্য দেখুন</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={onExploreMore}
                className="font-bn h-12 sm:h-[52px] px-7 sm:px-8 border border-[#FAF8F4]/75 bg-[#171614]/25 backdrop-blur-[2px] text-[#FAF8F4] text-sm sm:text-[15px] font-medium tracking-[0.02em] hover:bg-[#FAF8F4]/15 transition-colors whitespace-nowrap"
              >
                আমাদের কালেকশন
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet bottom assurance strip in natural Bengali */}
      <div className="relative z-10 border-t border-white/15 bg-[#171614]/40 backdrop-blur-[4px]">
        <div className="font-bn max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-1.5 text-xs sm:text-[13px] text-[#EFE9DF]">
          <span>প্রতিটি পণ্যে ২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি</span>
          <span className="hidden sm:inline text-white/30" aria-hidden="true">|</span>
          <span>সারা বাংলাদেশে ক্যাশ অন ডেলিভারি</span>
          <span className="hidden sm:inline text-white/30" aria-hidden="true">|</span>
          <span>
            সরাসরি শোরুম সাপোর্ট · <span className="tabular-nums">01619104319</span>
          </span>
        </div>
      </div>
    </section>
  );
}
