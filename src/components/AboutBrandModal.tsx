import { useEffect } from 'react';
import {
  ArrowRight,
  Headphones,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import {
  BRAND_LOGO,
  LUXURY_HERO_IMAGE,
  SHOWROOM_ADDRESS,
  STORE_EMAIL,
  UNIVERSAL_WARRANTY_LABEL,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface AboutBrandModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenWarrantyPolicy: () => void;
  onExploreCollection: () => void;
}

export function AboutBrandModal({
  isOpen,
  onClose,
  onOpenWarrantyPolicy,
  onExploreCollection,
}: AboutBrandModalProps) {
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
      aria-labelledby="about-brand-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#171614]/65 backdrop-blur-[2px] p-0 md:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] bg-white border border-[#E5DFD5] flex flex-col overflow-hidden animate-modal-in font-bn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#FAF8F4] border-b border-[#E5DFD5] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <img
              src={BRAND_LOGO}
              alt="FurniSpot"
              className="w-8 h-8 rounded-full object-cover bg-[#171614] border border-[#967447]/60"
            />
            <span className="font-serif text-xl font-semibold text-[#171614]">
              Furni<span className="text-[#967447]">Spot</span>
            </span>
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

        <div className="flex-1 overflow-y-auto">
          {/* Editorial Hero Banner */}
          <div className="relative h-56 sm:h-72 bg-[#171614] overflow-hidden">
            <ResilientImage
              src={LUXURY_HERO_IMAGE}
              alt="FurniSpot শোরুম ও ফার্নিচার কালেকশন"
              fallbackTitle="FurniSpot"
              className="w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#171614]/85 via-[#171614]/35 to-transparent flex flex-col justify-end p-6 sm:p-10 text-white">
              <p className="text-xs font-medium text-[#E8DAC2] tracking-[0.06em]">
                আমাদের সম্পর্কে · About FurniSpot
              </p>
              <h2
                id="about-brand-title"
                className="font-bn-serif text-3xl sm:text-4xl font-semibold mt-1 leading-tight"
              >
                ঘরের সৌন্দর্য ও আরামের নির্ভরযোগ্য ঠিকানা
              </h2>
            </div>
          </div>

          <div className="p-6 sm:p-10 space-y-8">
            <div className="space-y-4 max-w-2xl">
              <h3 className="font-bn-serif text-2xl font-semibold text-[#171614]">
                আমাদের দর্শন ও কাজ
              </h3>
              <p className="text-sm leading-[1.9] text-[#544F48]">
                <strong className="font-sans text-[#171614]">FurniSpot</strong> বিশ্বাস করে, একটি সুন্দর ঘর শুধু সাজসজ্জার বিষয় নয়—এটি প্রতিদিনের প্রশান্তি ও স্বাচ্ছন্দ্যের জায়গা। উত্তরা, ঢাকার আমাদের নিজস্ব শোরুম ও ওয়ার্কশপ থেকে আমরা আধুনিক ডাইনিং সেট, রিডিং টেবিল, টি টেবিল ও দৈনন্দিন ব্যবহারের টেকসই ফার্নিচার সারা বাংলাদেশে পৌঁছে দিই।
              </p>
              <p className="text-sm leading-[1.9] text-[#544F48]">
                আমরা স্বচ্ছতাকে সর্বোচ্চ গুরুত্ব দিই: প্রতিটি পণ্যের আসল বিবরণ, পরিমাপ গাইড, প্রকৃত স্টক অবস্থা এবং যাচাইকৃত গ্রাহকদের মতামত ছাড়া কোনো কৃত্রিম রিভিউ বা ভুয়া ছাড় প্রকাশ করি না।
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 bg-[#FAF8F4] border border-[#E5DFD5] space-y-2">
                <ShieldCheck className="w-5 h-5 text-[#967447] stroke-[1.6]" aria-hidden="true" />
                <h4 className="font-bn-serif text-lg font-semibold text-[#171614]">
                  {UNIVERSAL_WARRANTY_LABEL}
                </h4>
                <p className="text-xs text-[#686259] leading-[1.8]">
                  কাঠ, প্লাস্টিক, মেটাল, চেয়ার, ডাইনিং সেট, টেবিল, বুকশেলফসহ আমাদের প্রতিটি পণ্যে সমানভাবে ২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি থাকছে।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWarrantyPolicy();
                  }}
                  className="text-xs font-semibold text-[#967447] hover:underline pt-1 inline-flex items-center gap-1"
                >
                  <span>ওয়ারেন্টি নীতিমালা দেখুন</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>

              <div className="p-5 bg-[#FAF8F4] border border-[#E5DFD5] space-y-2">
                <Truck className="w-5 h-5 text-[#967447] stroke-[1.6]" aria-hidden="true" />
                <h4 className="font-bn-serif text-lg font-semibold text-[#171614]">
                  সারা বাংলাদেশে নিরাপদ ডেলিভারি
                </h4>
                <p className="text-xs text-[#686259] leading-[1.8]">
                  যত্নসহকারে প্যাকেজিং করে ঢাকা সিটি, পার্শ্ববর্তী এলাকা এবং দেশের যেকোনো জেলায় হোম ডেলিভারি ও ক্যাশ অন ডেলিভারি সুবিধা (যেখানে উপলব্ধ)।
                </p>
              </div>

              <div className="p-5 bg-[#FAF8F4] border border-[#E5DFD5] space-y-2">
                <Sparkles className="w-5 h-5 text-[#967447] stroke-[1.6]" aria-hidden="true" />
                <h4 className="font-bn-serif text-lg font-semibold text-[#171614]">
                  মানসম্মত ডিজাইন ও ফিনিশিং
                </h4>
                <p className="text-xs text-[#686259] leading-[1.8]">
                  আধুনিক অ্যাপার্টমেন্ট ও পরিবারের প্রয়োজন অনুযায়ী মজবুত ফ্রেম, রুচিশীল রঙ ও সহজ রক্ষণাবেক্ষণযোগ্য ফিনিশে প্রতিটি পণ্য তৈরি।
                </p>
              </div>

              <div className="p-5 bg-[#FAF8F4] border border-[#E5DFD5] space-y-2">
                <Headphones className="w-5 h-5 text-[#967447] stroke-[1.6]" aria-hidden="true" />
                <h4 className="font-bn-serif text-lg font-semibold text-[#171614]">
                  সরাসরি কাস্টমার সাপোর্ট
                </h4>
                <p className="text-xs text-[#686259] leading-[1.8]">
                  অর্ডার, সাইজ কাস্টমাইজেশন বা ডেলিভারি সংক্রান্ত যেকোনো প্রশ্নে সরাসরি আমাদের উত্তরা শোরুম টিমের সাথে WhatsApp-এ যোগাযোগ করুন।
                </p>
              </div>
            </div>

            <div className="p-6 bg-[#171614] text-[#FAF8F4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E8DAC2]">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>আমাদের শোরুম</span>
                </p>
                <p className="font-sans text-xs sm:text-sm text-white">{SHOWROOM_ADDRESS}</p>
                <p className="font-sans text-[11px] text-[#A8A095]">
                  WhatsApp: {WHATSAPP_DISPLAY} · {STORE_EMAIL}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 shrink-0">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    'Hello FurniSpot! I would like to learn more about your showroom and furniture collection.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-4 bg-[#1B4D34] hover:bg-[#153D29] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onExploreCollection();
                  }}
                  className="h-10 px-4 bg-[#C8A670] hover:bg-[#D9BA86] text-[#171614] text-xs font-semibold transition-colors"
                >
                  কালেকশন দেখুন
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
