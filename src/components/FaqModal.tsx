import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, MessageCircle, Search, X } from 'lucide-react';
import { ALL_FAQS, FAQ_CATEGORIES, type FaqCategory } from '../data/articles';
import { WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from '../data/catalog';

interface FaqModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FaqModal({ isOpen, onClose }: FaqModalProps) {
  const [selectedCat, setSelectedCat] = useState<FaqCategory>('সব');
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_FAQS.filter((item) => {
      if (selectedCat !== 'সব' && item.category !== selectedCat) return false;
      if (!q) return true;
      return item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
    });
  }, [selectedCat, query]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="faq-modal-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#171614]/65 backdrop-blur-[2px] p-0 md:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] bg-white border border-[#E5DFD5] flex flex-col overflow-hidden animate-modal-in font-bn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 bg-[#FAF8F4] border-b border-[#E5DFD5] flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-[11px] font-medium text-[#967447]">সহায়তা কেন্দ্র · FAQ</p>
            <h2
              id="faq-modal-title"
              className="font-bn-serif text-2xl sm:text-3xl font-semibold text-[#171614]"
            >
              সচরাচর জিজ্ঞাসিত প্রশ্নোত্তর
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#EFEAE0]"
          >
            <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-[#E5DFD5] space-y-3 bg-white shrink-0">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#686259] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpenIdx(0);
              }}
              placeholder="প্রশ্ন খুঁজুন (যেমন: ডেলিভারি, ওয়ারেন্টি, কুপন, ইনভয়েস)..."
              className="w-full h-10 pl-10 pr-4 text-sm bg-[#FAF8F4] border border-[#DED7CB] focus-visible:outline-2 focus-visible:outline-[#171614]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {FAQ_CATEGORIES.map((cat) => {
              const active = selectedCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCat(cat);
                    setOpenIdx(0);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#171614] text-[#FAF8F4] border-[#171614]'
                      : 'bg-white text-[#544F48] border-[#DED7CB] hover:border-[#171614]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {filtered.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="font-bn-serif text-xl text-[#171614]">কোনো প্রশ্ন পাওয়া যায়নি</p>
              <p className="text-xs text-[#686259]">
                সরাসরি WhatsApp-এ আপনার প্রশ্নটি জিজ্ঞেস করুন।
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E5DFD5]">
              {filtered.map((item, idx) => {
                const isOpenItem = openIdx === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpenItem ? null : idx)}
                      aria-expanded={isOpenItem}
                      className="w-full py-4 flex items-center justify-between gap-4 text-left hover:text-[#967447] transition-colors"
                    >
                      <div>
                        <span className="text-[10px] font-medium text-[#967447] block mb-0.5">
                          {item.category}
                        </span>
                        <span className="font-bn-serif text-lg font-medium text-[#171614] leading-snug">
                          {item.q}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#967447] shrink-0 transition-transform duration-200 ${
                          isOpenItem ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpenItem && (
                      <p className="pb-4 text-sm text-[#544F48] leading-[1.85]">{item.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-[#FAF8F4] border-t border-[#E5DFD5] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-[#686259]">
            আরও কোনো প্রশ্ন আছে? সরাসরি আমাদের সাপোর্ট টিমের সাথে কথা বলুন।
          </p>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              'Hello FurniSpot! I have a question that is not listed in the FAQ.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-4 bg-[#1B4D34] hover:bg-[#153D29] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>WhatsApp ({WHATSAPP_DISPLAY})</span>
          </a>
        </div>
      </div>
    </div>
  );
}
