import { useEffect } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, MessageCircle, X } from 'lucide-react';
import type { InspirationArticle, Product } from '../types/store';
import { INSPIRATION_ARTICLES } from '../data/articles';
import { WHATSAPP_DISPLAY, WHATSAPP_NUMBER, formatBDT } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface InspirationSectionProps {
  onSelectArticle: (article: InspirationArticle) => void;
}

export function InspirationSection({ onSelectArticle }: InspirationSectionProps) {
  return (
    <section
      id="inspiration"
      aria-label="ফার্নিচার গাইড ও অনুপ্রেরণা"
      className="bg-[#FAF8F4] border-t border-[#E5DFD5] py-16 sm:py-24 font-bn"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 sm:pb-12 border-b border-[#E5DFD5]">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-[0.06em] text-[#967447] inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ব্লগ ও ডিজাইন গাইড</span>
            </p>
            <h2 className="font-bn-serif text-3xl sm:text-4xl font-semibold text-[#171614] leading-[1.3]">
              ফার্নিচার অনুপ্রেরণা ও ব্যবহারিক টিপস
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#686259] max-w-md leading-[1.75]">
            ঘর সাজানো, সঠিক মাপ নেওয়া এবং ফার্নিচারের যত্ন সম্পর্কে আমাদের সহজ ও কার্যকর পরামর্শসমূহ।
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 pt-8 sm:pt-10">
          {INSPIRATION_ARTICLES.map((article) => (
            <article
              key={article.id}
              className="group bg-white border border-[#E5DFD5] hover:border-[#967447] transition-all duration-300 flex flex-col overflow-hidden"
            >
              <button
                type="button"
                onClick={() => onSelectArticle(article)}
                className="text-left flex flex-col flex-1"
              >
                <div className="aspect-[4/3] bg-[#F2EDE4] overflow-hidden border-b border-[#E5DFD5]">
                  <ResilientImage
                    src={article.image}
                    alt={article.titleBn}
                    fallbackTitle={article.categoryBn}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-[11px] text-[#967447] font-medium flex items-center gap-1.5">
                      <span>{article.categoryBn}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#8A8277]">{article.readTimeBn}</span>
                    </p>
                    <h3 className="font-bn-serif text-lg sm:text-[19px] font-semibold text-[#171614] leading-snug group-hover:text-[#967447] transition-colors">
                      {article.titleBn}
                    </h3>
                    <p className="text-xs text-[#686259] leading-[1.75] line-clamp-3">
                      {article.excerptBn}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171614] group-hover:text-[#967447] transition-colors">
                    <span>সম্পূর্ণ পড়ুন</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

interface ArticleModalProps {
  article: InspirationArticle | null;
  allProducts: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function ArticleModal({
  article,
  allProducts,
  onClose,
  onSelectProduct,
}: ArticleModalProps) {
  useEffect(() => {
    if (!article) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [article, onClose]);

  if (!article) return null;

  const related = article.relatedProductIds
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#171614]/65 backdrop-blur-[2px] p-0 md:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] bg-white border border-[#E5DFD5] flex flex-col overflow-hidden animate-modal-in font-bn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#FAF8F4] border-b border-[#E5DFD5] flex items-center justify-between gap-4 shrink-0">
          <p className="text-xs font-medium text-[#967447]">
            {article.categoryBn} · {article.readTimeBn}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#EFEAE0]"
          >
            <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="aspect-[16/9] max-h-80 w-full bg-[#F2EDE4] overflow-hidden border-b border-[#E5DFD5]">
            <ResilientImage
              src={article.image}
              alt={article.titleBn}
              fallbackTitle={article.categoryBn}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10 space-y-6">
            <h2
              id="article-modal-title"
              className="font-bn-serif text-2xl sm:text-3xl font-semibold text-[#171614] leading-snug"
            >
              {article.titleBn}
            </h2>

            <div className="space-y-4 text-sm text-[#4F4A43] leading-[1.9]">
              {article.paragraphsBn.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="p-5 bg-[#FAF8F4] border border-[#E5DFD5] space-y-3">
              <p className="font-bn-serif text-lg font-semibold text-[#171614]">
                গুরুত্বপূর্ণ টিপস
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-[#4F4A43]">
                {article.tipsBn.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#1B4D34] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {related.length > 0 && (
              <div className="pt-4 border-t border-[#E5DFD5] space-y-3">
                <p className="font-bn-serif text-xl font-semibold text-[#171614]">
                  সম্পর্কিত ফার্নিচার দেখুন
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {related.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(p);
                      }}
                      className="text-left border border-[#E5DFD5] hover:border-[#171614] bg-[#FAF8F4] transition-colors overflow-hidden"
                    >
                      <div className="aspect-[4/3] bg-[#F2EDE4] overflow-hidden">
                        <ResilientImage
                          src={p.image}
                          alt={p.name}
                          fallbackTitle={p.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3">
                        <p className="font-serif text-base font-medium text-[#171614] truncate">
                          {p.name}
                        </p>
                        <p className="font-sans text-xs font-semibold text-[#967447] tabular-nums">
                          {formatBDT(p.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                `Hello FurniSpot! I read "${article.titleBn}" and would like design advice for my home.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 bg-[#1B4D34] hover:bg-[#153D29] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>
                ফার্নিচার পরামর্শ নিন · <span className="font-sans tabular-nums">{WHATSAPP_DISPLAY}</span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
