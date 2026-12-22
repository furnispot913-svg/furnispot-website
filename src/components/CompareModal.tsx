import { useEffect } from 'react';
import { Scale, ShieldCheck, ShoppingBag, Trash2, X } from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import {
  UNIVERSAL_WARRANTY_LABEL,
  formatBDT,
  getRealStockStatus,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface CompareBarProps {
  products: Product[];
  onOpenCompare: () => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
}

export function CompareBar({
  products,
  onOpenCompare,
  onRemove,
  onClear,
}: CompareBarProps) {
  if (products.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="পণ্য তুলনা বার"
      className="fixed bottom-[64px] md:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-2xl bg-[#171614] text-[#FAF8F4] border border-[#967447]/60 shadow-[0_16px_40px_rgba(23,22,20,0.35)] px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-3 animate-modal-in font-bn"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex items-center -space-x-1.5 shrink-0">
          {products.map((p) => (
            <div key={p.id} className="relative group">
              <img
                src={p.image}
                alt={p.name}
                className="w-10 h-10 object-cover border border-[#FAF8F4]/60 bg-[#252320]"
              />
              <button
                type="button"
                onClick={() => onRemove(p.id)}
                aria-label={`${p.name} তুলনা থেকে সরান`}
                className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#8B2626] text-white inline-flex items-center justify-center text-[9px]"
              >
                <X className="w-2.5 h-2.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <div className="min-w-0 hidden sm:block">
          <p className="text-xs font-semibold text-[#FAF8F4] truncate">
            তুলনার জন্য {products.length} টি পণ্য নির্বাচিত (সর্বোচ্চ ৩ টি)
          </p>
          <p className="text-[11px] text-[#C8A670] truncate">
            মূল্য, সাইজ, উপাদান ও ওয়ারেন্টি পাশাপাশি দেখুন
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onClear}
          aria-label="সব মুছুন"
          className="h-9 px-2.5 text-xs text-[#D7D1C7] hover:text-white inline-flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">মুছুন</span>
        </button>

        <button
          type="button"
          onClick={onOpenCompare}
          className="h-9 px-4 bg-[#C8A670] hover:bg-[#D9BA86] text-[#171614] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <Scale className="w-3.5 h-3.5" aria-hidden="true" />
          <span>তুলনা করুন ({products.length})</span>
        </button>
      </div>
    </div>
  );
}

interface CompareModalProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToBag: (product: Product, variant: ProductVariant, qty: number) => void;
  onOpenWarrantyPolicy: () => void;
}

export function CompareModal({
  isOpen,
  products,
  onClose,
  onRemove,
  onSelectProduct,
  onAddToBag,
  onOpenWarrantyPolicy,
}: CompareModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#171614]/65 backdrop-blur-[2px] p-0 md:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] bg-white border border-[#E5DFD5] flex flex-col overflow-hidden animate-modal-in font-bn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 bg-[#FAF8F4] border-b border-[#E5DFD5] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <Scale className="w-5 h-5 text-[#967447]" aria-hidden="true" />
            <div>
              <h2
                id="compare-modal-title"
                className="font-bn-serif text-2xl font-semibold text-[#171614]"
              >
                পণ্য তুলনা (Product Comparison)
              </h2>
              <p className="text-xs text-[#686259]">
                সঠিক সিদ্ধান্ত নিতে মূল্য, সাইজ, উপাদান, রঙ ও ওয়ারেন্টি পাশাপাশি যাচাই করুন
              </p>
            </div>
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

        <div className="flex-1 overflow-auto p-4 sm:p-6">
          {products.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <Scale className="w-8 h-8 text-[#967447] mx-auto stroke-[1.5]" aria-hidden="true" />
              <p className="font-bn-serif text-2xl font-semibold text-[#171614]">
                তুলনা করার জন্য কোনো পণ্য নির্বাচিত নেই
              </p>
              <p className="text-xs text-[#686259]">
                যেকোনো পণ্যের কার্ডে “তুলনা” আইকনে ক্লিক করে সর্বোচ্চ ৩ টি পণ্য যোগ করুন।
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="w-40 p-3 text-left text-xs font-semibold text-[#686259] bg-[#FAF8F4] border border-[#E5DFD5] align-top">
                      বৈশিষ্ট্য
                    </th>
                    {products.map((p) => (
                      <th
                        key={p.id}
                        className="p-3 bg-white border border-[#E5DFD5] align-top text-left"
                      >
                        <div className="space-y-2.5">
                          <div className="relative aspect-[4/3] bg-[#F2EDE4] overflow-hidden border border-[#E5DFD5]">
                            <ResilientImage
                              src={p.image}
                              alt={p.name}
                              fallbackTitle={p.name}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => onRemove(p.id)}
                              aria-label={`${p.name} সরান`}
                              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 border border-[#E5DFD5] inline-flex items-center justify-center text-[#544F48] hover:bg-[#8B2626] hover:text-white transition-colors"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <div>
                            <p className="font-sans text-[10px] uppercase tracking-[0.1em] text-[#967447] font-semibold">
                              {p.category}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onSelectProduct(p);
                              }}
                              className="font-serif text-lg font-medium text-[#171614] hover:text-[#967447] text-left leading-snug"
                            >
                              {p.name}
                            </button>
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="text-xs sm:text-sm">
                  <tr>
                    <td className="p-3 font-semibold text-[#686259] bg-[#FAF8F4] border border-[#E5DFD5]">
                      মূল্য
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border border-[#E5DFD5] font-sans tabular-nums">
                        <span className="text-base font-bold text-[#171614]">
                          {formatBDT(p.price)}
                        </span>
                        {p.originalPrice && p.originalPrice > p.price && (
                          <div className="text-[11px] text-[#8A8277] mt-0.5">
                            <span className="line-through">{formatBDT(p.originalPrice)}</span>
                            <span className="font-bn text-[#967447] ml-2">
                              সাশ্রয় {formatBDT(p.originalPrice - p.price)}
                            </span>
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="p-3 font-semibold text-[#686259] bg-[#FAF8F4] border border-[#E5DFD5]">
                      স্টক অবস্থা
                    </td>
                    {products.map((p) => {
                      const stock = getRealStockStatus(p);
                      return (
                        <td key={p.id} className="p-3 border border-[#E5DFD5] text-xs font-semibold">
                          <span
                            className={
                              stock.tone === 'out-of-stock'
                                ? 'text-[#8B2626]'
                                : stock.tone === 'low-stock'
                                  ? 'text-[#966509]'
                                  : 'text-[#1B4D34]'
                            }
                          >
                            {stock.labelBn}
                          </span>
                        </td>
                      );
                    })}
                  </tr>

                  <tr>
                    <td className="p-3 font-semibold text-[#686259] bg-[#FAF8F4] border border-[#E5DFD5]">
                      পরিমাপ / সাইজ
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border border-[#E5DFD5] font-sans font-medium text-[#171614]">
                        {p.dimensionsLabel}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="p-3 font-semibold text-[#686259] bg-[#FAF8F4] border border-[#E5DFD5]">
                      উপাদান
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border border-[#E5DFD5] font-sans text-xs text-[#4F4A43]">
                        {p.materialSummary}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="p-3 font-semibold text-[#686259] bg-[#FAF8F4] border border-[#E5DFD5]">
                      রঙ ও ফিনিশ
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border border-[#E5DFD5]">
                        <div className="flex flex-wrap gap-1.5">
                          {p.variants.map((v) => (
                            <span
                              key={v.id}
                              className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-sans bg-[#FAF8F4] border border-[#E5DFD5]"
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/15"
                                style={{ backgroundColor: v.swatchHex }}
                                aria-hidden="true"
                              />
                              <span>{v.label}</span>
                            </span>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="p-3 font-semibold text-[#686259] bg-[#FAF8F4] border border-[#E5DFD5]">
                      ওয়ারেন্টি
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border border-[#E5DFD5]">
                        <button
                          type="button"
                          onClick={onOpenWarrantyPolicy}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#745834] hover:text-[#171614]"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-[#967447] shrink-0" aria-hidden="true" />
                          <span>{UNIVERSAL_WARRANTY_LABEL}</span>
                        </button>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="p-3 font-semibold text-[#686259] bg-[#FAF8F4] border border-[#E5DFD5]">
                      ডেলিভারি
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border border-[#E5DFD5] text-xs text-[#4F4A43]">
                        সারা বাংলাদেশে হোম ডেলিভারি
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="p-3 font-semibold text-[#686259] bg-[#FAF8F4] border border-[#E5DFD5]">
                      অ্যাকশন
                    </td>
                    {products.map((p) => {
                      const stock = getRealStockStatus(p);
                      return (
                        <td key={p.id} className="p-3 border border-[#E5DFD5]">
                          <div className="flex flex-col gap-2">
                            <button
                              type="button"
                              disabled={!stock.available}
                              onClick={() => {
                                onAddToBag(p, p.variants[0], 1);
                                onClose();
                              }}
                              className="w-full h-9 px-3 bg-[#171614] hover:bg-[#967447] text-[#FAF8F4] text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-45 transition-colors"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{stock.available ? 'ব্যাগে যোগ করুন' : 'স্টক শেষ'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onSelectProduct(p);
                              }}
                              className="w-full h-8 px-3 border border-[#DED7CB] hover:border-[#171614] text-xs font-medium text-[#171614] transition-colors"
                            >
                              বিস্তারিত দেখুন
                            </button>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
