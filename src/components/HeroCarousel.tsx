import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_BANNERS } from '../data/catalog';
import type { ProductCategory } from '../types/store';

interface HeroCarouselProps {
  onSelectCategory: (category: ProductCategory | 'All') => void;
}

export function HeroCarousel({ onSelectCategory }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_BANNERS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_BANNERS.length) % HERO_BANNERS.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_BANNERS.length);
  };

  const prevIdx = (activeIndex - 1 + HERO_BANNERS.length) % HERO_BANNERS.length;
  const nextIdx = (activeIndex + 1) % HERO_BANNERS.length;

  return (
    <section
      id="hero"
      aria-label="FurniSpot banner slider"
      className="relative w-full bg-[#EFECE6] overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative max-w-[1440px] mx-auto">
        {/* Main horizontal showcase with subtle left/right peek on desktop & wide mobile */}
        <div className="relative flex items-center justify-center overflow-hidden">
          {/* Left peek slice */}
          <div
            aria-hidden="true"
            className="hidden sm:block w-[7%] lg:w-[8%] shrink-0 overflow-hidden opacity-35 aspect-[1280/714] self-stretch"
          >
            <img
              src={HERO_BANNERS[prevIdx].image}
              alt=""
              className="w-full h-full object-cover object-right"
            />
          </div>

          {/* Active full banner */}
          <div className="w-full sm:w-[86%] lg:w-[84%] shrink-0 relative overflow-hidden bg-[#D9D5CC]">
            <div
              className="flex transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
              {HERO_BANNERS.map((banner) => (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => onSelectCategory(banner.category)}
                  aria-label={banner.alt}
                  className="w-full shrink-0 aspect-[16/9] sm:aspect-[1280/600] lg:aspect-[1280/520] block overflow-hidden bg-[#D9D5CC]"
                >
                  <img
                    src={banner.image}
                    alt={banner.alt}
                    className="w-full h-full object-cover object-center"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right peek slice */}
          <div
            aria-hidden="true"
            className="hidden sm:block w-[7%] lg:w-[8%] shrink-0 overflow-hidden opacity-35 aspect-[1280/714] self-stretch"
          >
            <img
              src={HERO_BANNERS[nextIdx].image}
              alt=""
              className="w-full h-full object-cover object-left"
            />
          </div>
        </div>

        {/* Left Circular Arrow */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous banner"
          className="absolute left-2.5 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#1A1A18]/50 hover:bg-[#1A1A18]/75 text-white inline-flex items-center justify-center transition-colors backdrop-blur-[2px]"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.2]" aria-hidden="true" />
        </button>

        {/* Right Circular Arrow */}
        <button
          type="button"
          onClick={goNext}
          aria-label="Next banner"
          className="absolute right-2.5 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#1A1A18]/50 hover:bg-[#1A1A18]/75 text-white inline-flex items-center justify-center transition-colors backdrop-blur-[2px]"
        >
          <ChevronRight className="w-5 h-5 stroke-[2.2]" aria-hidden="true" />
        </button>

        {/* Bottom Centered Capsule Pagination Dots */}
        <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-20">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#4A4945]/60 backdrop-blur-xs">
            {HERO_BANNERS.map((banner, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show banner ${idx + 1}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={`h-2.5 rounded-full transition-all duration-200 ${
                    isActive
                      ? 'w-7 bg-[#F5AA00]'
                      : 'w-2.5 bg-white/85 hover:bg-white'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
