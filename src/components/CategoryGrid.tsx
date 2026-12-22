import { ArrowUpRight } from 'lucide-react';
import { SHOWCASE_CATEGORIES } from '../data/catalog';
import type { ProductCategory } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface CategoryGridProps {
  activeCategory: string;
  onSelectCategory: (category: ProductCategory) => void;
}

export function CategoryGrid({ activeCategory, onSelectCategory }: CategoryGridProps) {
  return (
    <section
      id="collections"
      aria-label="Featured furniture collections"
      className="bg-[#FFFFFF] py-16 sm:py-24"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 sm:pb-12 border-b border-[#E5DFD5]">
          <div className="space-y-2">
            <p className="font-bn text-xs font-medium tracking-[0.06em] text-[#967447]">
              বাছাইকৃত কালেকশন
            </p>
            <h2 className="font-bn-serif text-3xl sm:text-4xl font-semibold text-[#171614] leading-[1.3]">
              আমাদের বিশেষ কালেকশন
            </h2>
          </div>
          <p className="font-bn text-xs sm:text-sm text-[#686259] max-w-sm leading-[1.75]">
            প্রতিটি ঘরের জন্য নিখুঁত পরিমাপ, দীর্ঘস্থায়ী মান ও রুচিশীল নকশায় তৈরি আধুনিক আসবাবপত্র।
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-8 sm:pt-10">
          {SHOWCASE_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className={`group relative overflow-hidden aspect-square sm:aspect-[4/5] bg-[#F2EDE4] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#967447] ${
                  isSelected ? 'ring-2 ring-[#967447] ring-offset-2' : ''
                }`}
              >
                <ResilientImage
                  src={category.image}
                  alt={category.label}
                  fallbackTitle={category.label}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#171614]/78 via-[#171614]/15 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex items-end justify-between gap-2 text-[#FAF8F4]">
                  <div>
                    <h3 className="font-serif text-xl sm:text-2xl font-medium leading-none">
                      {category.label}
                    </h3>
                    <p className="font-bn text-[11px] sm:text-xs text-[#E8DAC2] mt-1.5">
                      {category.subtitleBn}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 shrink-0 text-[#FAF8F4]/80 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
