import { useMemo, useState } from 'react';
import { CheckCircle2, MessageCircle, Ruler } from 'lucide-react';
import type { Product } from '../types/store';
import { WHATSAPP_NUMBER } from '../data/catalog';

interface MeasurementGuideProps {
  product: Product;
}

interface ParsedDimensions {
  isRound: boolean;
  lengthFt: number | null;
  widthFt: number | null;
  diameterFt: number | null;
  minRoomFt: string;
  seatsLabelBn: string;
}

function parseDimensions(label: string, productName: string): ParsedDimensions {
  const lower = label.toLowerCase();
  const isRound = lower.includes('round') || lower.includes('dia');
  const numbers = label.match(/\d+(\.\d+)?/g)?.map(Number) ?? [];

  if (isRound && numbers.length >= 1) {
    const d = numbers[0];
    const minRoom = Math.ceil(d + 4);
    return {
      isRound: true,
      lengthFt: null,
      widthFt: null,
      diameterFt: d,
      minRoomFt: `${minRoom} × ${minRoom} ফুট`,
      seatsLabelBn: d >= 3 ? '৪ জন আরামদায়ক বসার জন্য' : '২ জনের টি/কফি কর্নারের জন্য',
    };
  }

  if (numbers.length >= 2) {
    const l = Math.max(numbers[0], numbers[1]);
    const w = Math.min(numbers[0], numbers[1]);
    const nameLower = productName.toLowerCase();
    const isReading = nameLower.includes('reading') || nameLower.includes('study');
    const isSix = nameLower.includes('6 chair') || l >= 5;
    const clearance = isReading ? 3 : 4.5;
    const roomL = (l + clearance).toFixed(1).replace(/\.0$/, '');
    const roomW = (w + (isReading ? 2.5 : 4.5)).toFixed(1).replace(/\.0$/, '');

    return {
      isRound: false,
      lengthFt: l,
      widthFt: w,
      diameterFt: null,
      minRoomFt: `${roomL} × ${roomW} ফুট`,
      seatsLabelBn: isReading
        ? '১ জনের স্টাডি / ল্যাপটপ কাজের জন্য'
        : isSix
          ? '৬ জনের পারিবারিক ডাইনিং-এর জন্য'
          : '৪ জনের আরামদায়ক ডাইনিং-এর জন্য',
    };
  }

  return {
    isRound: false,
    lengthFt: null,
    widthFt: null,
    diameterFt: null,
    minRoomFt: 'ঘরের মাপ অনুযায়ী কাস্টম পরামর্শ নিন',
    seatsLabelBn: 'দৈনন্দিন ব্যবহারের উপযোগী',
  };
}

function ftToInch(ft: number): string {
  return `${Math.round(ft * 12)}"`;
}

function ftToCm(ft: number): string {
  return `${Math.round(ft * 30.48)} সে.মি.`;
}

export function MeasurementGuide({ product }: MeasurementGuideProps) {
  const [unit, setUnit] = useState<'ft' | 'in' | 'cm'>('ft');
  const parsed = useMemo(
    () => parseDimensions(product.dimensionsLabel, product.name),
    [product.dimensionsLabel, product.name]
  );

  const fmt = (ft: number | null) => {
    if (ft === null) return '—';
    if (unit === 'in') return ftToInch(ft);
    if (unit === 'cm') return ftToCm(ft);
    return `${ft} ফুট`;
  };

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello FurniSpot! I need help checking if "${product.name}" (${product.dimensionsLabel}) fits my room.`
  )}`;

  return (
    <div className="mt-3 p-4 bg-[#FAF8F4] border border-[#E5DFD5] space-y-4 font-bn animate-modal-in">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#171614]">
          <Ruler className="w-4 h-4 text-[#967447]" aria-hidden="true" />
          <span>বিস্তারিত পরিমাপ ও স্পেস গাইড</span>
        </div>

        <div className="inline-flex border border-[#DED7CB] bg-white text-[11px] font-sans">
          {([
            { id: 'ft', label: 'Feet' },
            { id: 'in', label: 'Inch' },
            { id: 'cm', label: 'CM' },
          ] as const).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setUnit(opt.id)}
              className={`px-2.5 py-1 transition-colors ${
                unit === opt.id
                  ? 'bg-[#171614] text-white font-semibold'
                  : 'text-[#686259] hover:text-[#171614]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Architectural Top-View Diagram */}
      <div className="bg-white border border-[#E5DFD5] p-4 flex flex-col sm:flex-row items-center gap-5">
        <div className="w-full sm:w-44 h-36 shrink-0 flex items-center justify-center bg-[#FAF8F4] border border-dashed border-[#C8A670]/80 p-3 relative">
          <span className="absolute top-1 left-2 text-[9px] text-[#967447] font-semibold">
            প্রস্তাবিত ফাঁকা জায়গা
          </span>
          {parsed.isRound ? (
            <div className="relative w-20 h-20 rounded-full border-2 border-[#171614] bg-[#F2EDE4] flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-semibold text-[#171614] font-sans tabular-nums">
                Ø {fmt(parsed.diameterFt)}
              </span>
              <span className="text-[9px] text-[#686259]">রাউন্ড</span>
            </div>
          ) : (
            <div className="relative w-28 h-16 border-2 border-[#171614] bg-[#F2EDE4] flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-semibold text-[#171614] font-sans tabular-nums">
                {parsed.lengthFt ? fmt(parsed.lengthFt) : product.dimensionsLabel}
              </span>
              {parsed.widthFt && (
                <span className="text-[9px] text-[#686259] font-sans tabular-nums">
                  × {fmt(parsed.widthFt)}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-2.5 text-xs">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-2.5 bg-[#FAF8F4] border border-[#EFEAE0]">
              <p className="text-[10px] text-[#686259]">
                {parsed.isRound ? 'ব্যাস (Diameter)' : 'দৈর্ঘ্য (Length)'}
              </p>
              <p className="text-sm font-semibold text-[#171614] tabular-nums mt-0.5">
                {parsed.isRound ? fmt(parsed.diameterFt) : fmt(parsed.lengthFt)}
              </p>
            </div>
            <div className="p-2.5 bg-[#FAF8F4] border border-[#EFEAE0]">
              <p className="text-[10px] text-[#686259]">
                {parsed.isRound ? 'আকৃতি (Shape)' : 'প্রস্থ (Width)'}
              </p>
              <p className="text-sm font-semibold text-[#171614] tabular-nums mt-0.5">
                {parsed.isRound ? 'গোলাকার' : fmt(parsed.widthFt)}
              </p>
            </div>
          </div>

          <div className="p-2.5 bg-[#FAF8F4] border border-[#EFEAE0] flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#686259]">ন্যূনতম প্রয়োজনীয় রুম</span>
            <span className="text-xs font-semibold text-[#967447]">{parsed.minRoomFt}</span>
          </div>
          <p className="text-[11px] text-[#544F48]">
            উপযোগিতা: <strong className="text-[#171614]">{parsed.seatsLabelBn}</strong>
          </p>
        </div>
      </div>

      <ul className="space-y-1.5 text-[11px] text-[#544F48]">
        <li className="flex items-start gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#1B4D34] shrink-0 mt-0.5" aria-hidden="true" />
          <span>অর্ডারের আগে মেঝেতে মাপার ফিতা দিয়ে টেবিলের জায়গা ও চেয়ার সরানোর ফাঁকা অংশ মেপে নিন।</span>
        </li>
        <li className="flex items-start gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#1B4D34] shrink-0 mt-0.5" aria-hidden="true" />
          <span>বাসার মূল দরজা ও লিফট/সিঁড়ির চওড়া অংশ যাচাই করে নিলে ডেলিভারি আরও সহজ হয়।</span>
        </li>
      </ul>

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4D34] hover:underline"
      >
        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
        <span>ঘরের মাপ নিয়ে WhatsApp-এ পরামর্শ নিন (01619104319)</span>
      </a>
    </div>
  );
}
