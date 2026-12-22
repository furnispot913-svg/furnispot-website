import { Heart, Scale, ShieldCheck, ShoppingBag } from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import {
  UNIVERSAL_WARRANTY_LABEL,
  formatBDT,
  getRealStockStatus,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  isSaved: boolean;
  isCompared?: boolean;
  labelTag?: string;
  onSelect: (product: Product) => void;
  onToggleSave: (productId: string) => void;
  onToggleCompare?: (productId: string) => void;
  onAddToBag: (product: Product, variant: ProductVariant, qty: number) => void;
}

export function ProductCard({
  product,
  isSaved,
  isCompared = false,
  labelTag,
  onSelect,
  onToggleSave,
  onToggleCompare,
  onAddToBag,
}: ProductCardProps) {
  const defaultVariant = product.variants[0];
  const stock = getRealStockStatus(product);

  return (
    <article className="group flex flex-col h-full bg-[#FFFFFF] transition-transform duration-300 ease-out hover:-translate-y-0.5">
      <div className="relative aspect-square bg-[#F2EDE4] overflow-hidden border border-[#E5DFD5]">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="w-full h-full block focus-visible:outline-2 focus-visible:outline-[#171614]"
        >
          <ResilientImage
            src={product.image}
            alt={product.name}
            fallbackTitle={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        </button>

        {/* Top-left real-time stock or offer label */}
        {!stock.available ? (
          <span className="font-bn absolute top-3 left-3 px-2.5 py-1 text-[11px] font-semibold bg-[#171614] text-[#FAF8F4]">
            স্টক শেষ
          </span>
        ) : stock.tone === 'low-stock' ? (
          <span className="font-bn absolute top-3 left-3 px-2.5 py-1 text-[11px] font-semibold bg-[#966509] text-white">
            {stock.labelBn}
          </span>
        ) : labelTag ? (
          <span className="font-bn absolute top-3 left-3 px-2.5 py-1 text-[11px] font-semibold bg-[#FAF8F4]/95 text-[#171614]">
            {labelTag}
          </span>
        ) : product.onSale ? (
          <span className="font-bn absolute top-3 left-3 px-2.5 py-1 text-[11px] font-semibold bg-[#171614] text-[#FAF8F4]">
            অফার
          </span>
        ) : null}

        {/* Right utility buttons: Save & Compare */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => onToggleSave(product.id)}
            aria-label={isSaved ? 'পছন্দের তালিকা থেকে সরান' : 'পছন্দের তালিকায় রাখুন'}
            className={`w-8 h-8 rounded-full inline-flex items-center justify-center border transition-colors ${
              isSaved
                ? 'bg-[#171614] text-[#FAF8F4] border-[#171614]'
                : 'bg-white/95 text-[#544F48] border-[#E5DFD5]/70 hover:bg-[#171614] hover:text-white'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>

          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(product.id)}
              aria-label={isCompared ? 'তুলনা থেকে সরান' : 'তুলনায় যোগ করুন'}
              title={isCompared ? 'তুলনা থেকে সরান' : 'তুলনা করুন'}
              className={`w-8 h-8 rounded-full inline-flex items-center justify-center border transition-colors ${
                isCompared
                  ? 'bg-[#967447] text-white border-[#967447]'
                  : 'bg-white/95 text-[#544F48] border-[#E5DFD5]/70 hover:bg-[#171614] hover:text-white'
              }`}
            >
              <Scale className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Unboxed editorial metadata below photo */}
      <div className="pt-3.5 pb-1 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] text-[#686259] flex items-center gap-1.5 truncate">
            <span className="uppercase tracking-[0.1em] text-[#967447] font-medium">
              {product.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.dimensionsLabel}</span>
          </p>

          <button
            type="button"
            onClick={() => onSelect(product)}
            className="font-serif text-[19px] sm:text-[21px] font-medium text-[#171614] hover:text-[#967447] text-left leading-snug line-clamp-1 transition-colors"
          >
            {product.name}
          </button>

          {/* Real-time color swatch dots indicator */}
          {product.variants.length > 1 && (
            <div className="flex items-center gap-1.5 pt-0.5">
              {product.variants.map((v) => (
                <span
                  key={v.id}
                  title={v.label}
                  className="w-2.5 h-2.5 rounded-full border border-black/15"
                  style={{ backgroundColor: v.swatchHex }}
                  aria-hidden="true"
                />
              ))}
              <span className="font-bn text-[10px] text-[#8A8277]">
                {product.variants.length} টি ফিনিশ
              </span>
            </div>
          )}

          <div className="pt-1 flex flex-wrap items-center gap-1.5">
            <span className="font-bn inline-flex items-center gap-1 px-2 py-1 text-[10px] sm:text-[11px] font-medium bg-[#FAF8F4] border border-[#E5DFD5] text-[#745834] leading-tight">
              <ShieldCheck className="w-3 h-3 shrink-0 text-[#967447]" aria-hidden="true" />
              <span className="truncate">{UNIVERSAL_WARRANTY_LABEL}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFEAE0]">
          <div className="flex items-baseline gap-2 min-w-0">
            <p className="text-[15px] font-semibold text-[#171614] tabular-nums">
              {formatBDT(product.price)}
            </p>
            {product.originalPrice && product.originalPrice > product.price && (
              <p className="text-[11px] text-[#8A8277] line-through tabular-nums">
                {formatBDT(product.originalPrice)}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={!stock.available}
            onClick={() => onAddToBag(product, defaultVariant, 1)}
            aria-label={
              stock.available
                ? `Add ${product.name} to bag`
                : `${product.name} sold out`
            }
            className="font-bn inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium text-[#171614] border border-[#DED7CB] hover:bg-[#171614] hover:text-[#FAF8F4] hover:border-[#171614] disabled:opacity-40 transition-colors shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5 stroke-[1.6]" aria-hidden="true" />
            <span className="hidden sm:inline">{stock.available ? 'যোগ করুন' : 'শেষ'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
