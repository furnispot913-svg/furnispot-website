import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import {
  Check,
  ChevronDown,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  Scale,
  ShieldCheck,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import {
  PRODUCT_EXTRA_GALLERY,
  UNIVERSAL_WARRANTY_LABEL,
  WHATSAPP_NUMBER,
  formatBDT,
  getRealStockStatus,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';
import { MeasurementGuide } from './MeasurementGuide';

interface ProductDetailModalProps {
  product: Product | null;
  allProducts: Product[];
  isSaved: boolean;
  isCompared?: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onOpenWarrantyPolicy: () => void;
  onToggleSave: (productId: string) => void;
  onToggleCompare?: (productId: string) => void;
  onAddToBag: (product: Product, variant: ProductVariant, quantity: number) => void;
  onBuyNow: (product: Product, variant: ProductVariant, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  allProducts,
  isSaved,
  isCompared = false,
  onClose,
  onSelectProduct,
  onOpenWarrantyPolicy,
  onToggleSave,
  onToggleCompare,
  onAddToBag,
  onBuyNow,
}: ProductDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const photos = useMemo(() => {
    if (!product) return [];
    const variantUrls = product.variants
      .map((v) => v.imageUrl)
      .filter((u): u is string => Boolean(u));
    const extras =
      product.galleryImages && product.galleryImages.length > 0
        ? product.galleryImages
        : PRODUCT_EXTRA_GALLERY[product.id] ?? [];
    const unique: string[] = [];
    [product.image, ...variantUrls, ...extras].forEach((url) => {
      if (url && !unique.includes(url)) unique.push(url);
    });
    return unique;
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCat = allProducts.filter(
      (p) => p.id !== product.id && p.category === product.category
    );
    const others = allProducts.filter(
      (p) => p.id !== product.id && p.category !== product.category
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [product, allProducts]);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
      setSelectedPhotoIdx(0);
      setQuantity(1);
      setIsZoomed(false);
      setGuideOpen(false);
      setZoomOrigin({ x: 50, y: 50 });
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = product.price + (activeVariant?.priceDelta ?? 0);
  const activePhoto = photos[selectedPhotoIdx] || activeVariant.imageUrl || product.image;
  const stock = getRealStockStatus(product);
  const maxQty = stock.maxOrderQty !== null ? stock.maxOrderQty : 99;
  const savings =
    product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice - product.price
      : 0;

  const handleSelectVariant = (variant: ProductVariant) => {
    setSelectedVariantId(variant.id);
    setIsZoomed(false);
    if (variant.imageUrl) {
      const idx = photos.indexOf(variant.imageUrl);
      if (idx >= 0) {
        setSelectedPhotoIdx(idx);
      }
    }
  };

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello FurniSpot! I would like to order:\nProduct: ${product.name}\nFinish: ${activeVariant.label}\nSize: ${product.dimensionsLabel}\nQuantity: ${quantity}\nTotal: ${formatBDT(unitPrice * quantity)}`
  )}`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#171614]/65 backdrop-blur-[2px] p-0 md:p-6"
      onClick={onClose}
    >
      <div
        ref={scrollContainerRef}
        className="relative bg-[#FFFFFF] w-full max-w-5xl max-h-[94vh] overflow-y-auto border border-[#E5DFD5] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="পণ্যের বিবরণ বন্ধ করুন"
          className="sticky md:absolute top-4 right-4 float-right md:float-none z-20 w-10 h-10 inline-flex items-center justify-center bg-white/95 text-[#171614] border border-[#E5DFD5] hover:bg-[#171614] hover:text-white transition-colors"
        >
          <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 clear-both md:clear-none">
          {/* Left: Multi-photo Product Gallery with Interactive Zoom & Variant Image Switch */}
          <div className="md:col-span-6 bg-[#FAF8F4] p-4 sm:p-6 flex flex-col gap-3">
            <div
              onClick={() => setIsZoomed((z) => !z)}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => {
                if (isZoomed) setZoomOrigin({ x: 50, y: 50 });
              }}
              className={`relative aspect-square bg-[#F2EDE4] overflow-hidden border border-[#E5DFD5] ${
                isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <div
                className="w-full h-full transition-transform duration-300 ease-out"
                style={{
                  transform: isZoomed ? 'scale(1.85)' : 'scale(1)',
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                }}
              >
                <ResilientImage
                  key={activePhoto}
                  src={activePhoto}
                  alt={`${product.name} — ${activeVariant.label}`}
                  fallbackTitle={product.name}
                  className="w-full h-full object-cover select-none transition-opacity duration-300"
                />
              </div>

              <span className="font-bn absolute top-3 left-3 px-2.5 py-1 bg-white/92 backdrop-blur-[2px] border border-[#E5DFD5] text-[11px] font-medium text-[#171614] max-w-[70%] truncate">
                ফিনিশ: <span className="font-sans">{activeVariant.label}</span>
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed((z) => !z);
                }}
                aria-label={isZoomed ? 'জুম কমান' : 'ছবি বড় করে দেখুন'}
                className="font-bn absolute bottom-3 right-3 h-9 px-3 bg-white/92 backdrop-blur-[2px] border border-[#E5DFD5] text-[#171614] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#171614] hover:text-white transition-colors"
              >
                {isZoomed ? (
                  <>
                    <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>ছোট করুন</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>জুম করুন</span>
                  </>
                )}
              </button>
            </div>

            {photos.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {photos.map((photoUrl, idx) => {
                  const isActive = idx === selectedPhotoIdx;
                  return (
                    <button
                      key={`${photoUrl}-${idx}`}
                      type="button"
                      onClick={() => {
                        setSelectedPhotoIdx(idx);
                        setIsZoomed(false);
                      }}
                      aria-label={`ছবি ${idx + 1} দেখুন`}
                      className={`relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 overflow-hidden border transition-all bg-[#F2EDE4] ${
                        isActive
                          ? 'border-[#171614] ring-1 ring-[#171614]'
                          : 'border-[#E5DFD5] opacity-70 hover:opacity-100'
                      }`}
                    >
                      <ResilientImage
                        src={photoUrl}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        fallbackTitle={product.name}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Contiguous Purchase, Color Selection, Measurement Guide & Specs */}
          <div className="md:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <p className="font-bn text-xs font-medium text-[#686259] flex items-center gap-2">
                  <span className="font-sans uppercase tracking-[0.12em] text-[#967447] text-[11px]">
                    {product.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      stock.tone === 'out-of-stock'
                        ? 'text-[#8B2626] font-semibold'
                        : stock.tone === 'low-stock'
                          ? 'text-[#966509] font-semibold'
                          : 'text-[#205A3C] font-semibold'
                    }
                  >
                    {stock.labelBn}
                  </span>
                </p>

                <h2
                  id="pdp-title"
                  className="font-serif text-3xl sm:text-4xl font-medium text-[#171614] mt-1.5 leading-tight"
                >
                  {product.name}
                </h2>

                <div className="flex flex-wrap items-baseline gap-3 mt-3">
                  <p className="text-2xl font-semibold text-[#171614] tabular-nums">
                    {formatBDT(unitPrice)}
                  </p>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <p className="text-sm text-[#8A8277] line-through tabular-nums">
                      {formatBDT(product.originalPrice + (activeVariant?.priceDelta ?? 0))}
                    </p>
                  )}
                  {savings > 0 && (
                    <span className="font-bn text-xs font-medium text-[#967447]">
                      সাশ্রয় <span className="font-sans tabular-nums">{formatBDT(savings)}</span>
                    </span>
                  )}
                </div>

                {/* Prominent Universal 2-Year Replacement Warranty Badge */}
                <button
                  type="button"
                  onClick={onOpenWarrantyPolicy}
                  className="font-bn mt-3.5 inline-flex items-center gap-2 px-3 py-1.5 bg-[#FAF8F4] border border-[#DED7CB] hover:border-[#967447] text-xs font-semibold text-[#171614] transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#967447] shrink-0" aria-hidden="true" />
                  <span>{UNIVERSAL_WARRANTY_LABEL}</span>
                  <span className="text-[11px] font-normal text-[#967447] underline ml-1">
                    নীতিমালা
                  </span>
                </button>
              </div>

              <div className="space-y-2.5">
                <p className="text-sm leading-relaxed text-[#4F4A43]">{product.description}</p>
                <p className="font-bn text-xs text-[#745834] bg-[#FAF8F4] border-l-2 border-[#967447] px-3 py-2">
                  এই পণ্যটি সহ FurniSpot-এর সকল ফার্নিচারে থাকছে <strong>{UNIVERSAL_WARRANTY_LABEL}</strong>।
                </p>
              </div>

              {/* Color / Finish selection with automatic photo switching */}
              <div className="pt-4 border-t border-[#E5DFD5]">
                <div className="flex items-baseline justify-between gap-4 mb-3">
                  <span className="font-bn text-xs font-semibold text-[#171614]">
                    রঙ ও ফিনিশ নির্বাচন করুন (ছবি পরিবর্তন হবে)
                  </span>
                  <span className="text-xs text-[#686259] truncate">{activeVariant.label}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const selected = variant.id === activeVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => handleSelectVariant(variant)}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs border transition-colors whitespace-nowrap min-h-[40px] ${
                          selected
                            ? 'border-[#171614] bg-[#FAF8F4] text-[#171614] font-semibold'
                            : 'border-[#E5DFD5] bg-white text-[#686259] hover:border-[#171614]/50'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0 inline-flex items-center justify-center"
                          style={{ backgroundColor: variant.swatchHex }}
                          aria-hidden="true"
                        >
                          {selected && <Check className="w-2.5 h-2.5 text-white drop-shadow" />}
                        </span>
                        <span>{variant.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Specifications Table + Interactive Measurement Guide */}
              <div className="pt-4 border-t border-[#E5DFD5]">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <p className="font-bn text-xs font-semibold text-[#171614]">
                    পণ্যের বিবরণ ও ওয়ারেন্টি
                  </p>
                  <button
                    type="button"
                    onClick={() => setGuideOpen((g) => !g)}
                    aria-expanded={guideOpen}
                    className="font-bn inline-flex items-center gap-1.5 text-xs font-semibold text-[#967447] hover:text-[#171614] transition-colors"
                  >
                    <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>পরিমাপ গাইড</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        guideOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <dl className="divide-y divide-[#EFEAE0] text-xs border-y border-[#EFEAE0]">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="font-bn text-[#686259]">সাইজ / পরিমাপ</dt>
                    <dd className="font-medium text-[#171614] text-right tabular-nums">
                      {product.dimensionsLabel}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="font-bn text-[#686259]">উপাদান</dt>
                    <dd className="font-medium text-[#171614] text-right">
                      {product.materialSummary}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="font-bn text-[#686259]">ওয়ারেন্টি</dt>
                    <dd className="font-bn font-semibold text-[#967447] text-right">
                      {UNIVERSAL_WARRANTY_LABEL}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="font-bn text-[#686259]">স্টক অবস্থা</dt>
                    <dd
                      className={`font-bn font-semibold text-right ${
                        stock.tone === 'out-of-stock'
                          ? 'text-[#8B2626]'
                          : stock.tone === 'low-stock'
                            ? 'text-[#966509]'
                            : 'text-[#1B4D34]'
                      }`}
                    >
                      {stock.labelBn}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="font-bn text-[#686259]">ডেলিভারি</dt>
                    <dd className="font-medium text-[#171614] text-right">
                      {product.deliveryInfo}
                    </dd>
                  </div>
                  {product.careNote && (
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="font-bn text-[#686259] shrink-0">যত্ন নির্দেশিকা</dt>
                      <dd className="text-[#4F4A43] text-right">{product.careNote}</dd>
                    </div>
                  )}
                </dl>

                {guideOpen && <MeasurementGuide product={product} />}
              </div>
            </div>

            {/* Purchase Action Stack */}
            <div className="pt-4 border-t border-[#E5DFD5] space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="inline-flex items-center border border-[#DED7CB] h-11 shrink-0 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="সংখ্যা কমান"
                    className="w-9 h-full inline-flex items-center justify-center hover:bg-[#FAF8F4]"
                  >
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={!stock.available || quantity >= maxQty}
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    aria-label="সংখ্যা বাড়ান"
                    className="w-9 h-full inline-flex items-center justify-center hover:bg-[#FAF8F4] disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!stock.available}
                  onClick={() => {
                    onAddToBag(product, activeVariant, quantity);
                    onClose();
                  }}
                  className="font-bn flex-1 h-11 px-3 border border-[#171614] text-[#171614] text-xs sm:text-sm font-semibold hover:bg-[#FAF8F4] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  ব্যাগে যোগ করুন
                </button>

                {onToggleCompare && (
                  <button
                    type="button"
                    onClick={() => onToggleCompare(product.id)}
                    aria-label={isCompared ? 'তুলনা থেকে সরান' : 'তুলনায় যোগ করুন'}
                    title={isCompared ? 'তুলনা থেকে সরান' : 'তুলনা করুন'}
                    className={`w-11 h-11 inline-flex items-center justify-center border transition-colors shrink-0 ${
                      isCompared
                        ? 'border-[#967447] bg-[#967447] text-white'
                        : 'border-[#DED7CB] text-[#686259] hover:border-[#171614]'
                    }`}
                  >
                    <Scale className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onToggleSave(product.id)}
                  aria-label={isSaved ? 'পছন্দের তালিকা থেকে সরান' : 'পছন্দের তালিকায় রাখুন'}
                  className={`w-11 h-11 inline-flex items-center justify-center border transition-colors shrink-0 ${
                    isSaved
                      ? 'border-[#171614] bg-[#171614] text-[#FAF8F4]'
                      : 'border-[#DED7CB] text-[#686259] hover:border-[#171614]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                disabled={!stock.available}
                onClick={() => {
                  onBuyNow(product, activeVariant, quantity);
                  onClose();
                }}
                className="font-bn w-full h-11 bg-[#171614] text-[#FAF8F4] text-sm font-semibold hover:bg-[#967447] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {stock.available ? (
                  <>
                    এখনই অর্ডার করুন ·{' '}
                    <span className="font-sans tabular-nums">{formatBDT(unitPrice * quantity)}</span>
                  </>
                ) : (
                  'স্টক শেষ'
                )}
              </button>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bn w-full h-10 bg-[#1B4D34] hover:bg-[#153D29] text-white text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>
                  WhatsApp-এ অর্ডার করুন · <span className="font-sans tabular-nums">01619104319</span>
                </span>
              </a>

              <div className="font-bn flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-[#686259]">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#967447]" aria-hidden="true" />
                  <span>সারা বাংলাদেশে ডেলিভারি</span>
                </span>
                <button
                  type="button"
                  onClick={onOpenWarrantyPolicy}
                  className="inline-flex items-center gap-1.5 hover:text-[#171614]"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#967447]" aria-hidden="true" />
                  <span>{UNIVERSAL_WARRANTY_LABEL}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-[#E5DFD5] bg-[#FAF8F4] p-6 sm:p-8">
            <div className="flex items-baseline justify-between gap-4 mb-5">
              <h3 className="font-bn-serif text-xl sm:text-2xl font-semibold text-[#171614]">
                আপনার আরও পছন্দ হতে পারে
              </h3>
              <span className="font-bn text-xs text-[#686259]">সম্পর্কিত পণ্যসমূহ</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
              {relatedProducts.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectProduct(rel)}
                  className="group text-left bg-white border border-[#E5DFD5] hover:border-[#171614] transition-colors overflow-hidden"
                >
                  <div className="aspect-square bg-[#F2EDE4] overflow-hidden">
                    <ResilientImage
                      src={rel.image}
                      alt={rel.name}
                      fallbackTitle={rel.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3 space-y-0.5">
                    <p className="font-serif text-base font-medium text-[#171614] truncate">
                      {rel.name}
                    </p>
                    <p className="text-[11px] text-[#686259] truncate">{rel.dimensionsLabel}</p>
                    <p className="text-xs font-semibold text-[#171614] tabular-nums pt-0.5">
                      {formatBDT(rel.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
