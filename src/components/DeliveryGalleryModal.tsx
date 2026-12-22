import { useEffect } from 'react';
import { ArrowRight, MessageCircle, X } from 'lucide-react';
import { WHATSAPP_NUMBER, type GalleryItem } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface DeliveryGalleryModalProps {
  item: GalleryItem | null;
  onClose: () => void;
  onViewProduct: (productId: string) => void;
}

export function DeliveryGalleryModal({
  item,
  onClose,
  onViewProduct,
}: DeliveryGalleryModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello FurniSpot! I saw "${item.title}" in your delivery gallery and would like to order a similar setup.`
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/80 backdrop-blur-[3px] p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#FAF8F4] border border-[#E5DFD5] overflow-hidden grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="গ্যালারি ভিউ বন্ধ করুন"
          className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/95 text-[#171614] border border-[#E5DFD5] inline-flex items-center justify-center hover:bg-[#171614] hover:text-white transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="md:col-span-8 bg-[#F2EDE4]">
          <ResilientImage
            src={item.image}
            alt={item.title}
            fallbackTitle={item.title}
            className="w-full h-full aspect-[4/3] object-cover"
          />
        </div>

        <div className="md:col-span-4 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#967447]">
              {item.location}
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#171614]">
              {item.title}
            </h3>
            <p className="text-xs sm:text-sm text-[#686259] leading-relaxed">
              {item.subtitle}
            </p>
          </div>

          <div className="space-y-2.5 font-bn">
            <button
              type="button"
              onClick={() => {
                onClose();
                onViewProduct(item.productId);
              }}
              className="w-full h-11 bg-[#171614] text-[#FAF8F4] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#967447] transition-colors"
            >
              <span>পণ্যটি দেখুন</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-10 border border-[#171614] text-[#171614] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#171614] hover:text-white transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>WhatsApp-এ অর্ডার করুন</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
