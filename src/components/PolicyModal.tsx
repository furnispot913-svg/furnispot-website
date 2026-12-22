import { useEffect } from 'react';
import { MessageCircle, ShieldCheck, X } from 'lucide-react';
import type { PolicyKey } from '../types/store';
import { WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from '../data/catalog';

interface PolicyModalProps {
  policyKey: PolicyKey | null;
  onClose: () => void;
}

const COVERED_CATEGORIES = [
  'কাঠের ফার্নিচার (Wooden Furniture)',
  'প্লাস্টিকের ফার্নিচার (Plastic Furniture)',
  'মেটাল ফার্নিচার (Metal Furniture)',
  'চেয়ার (Chairs)',
  'ডাইনিং সেট (Dining Sets)',
  'টেবিল (Tables)',
  'বুকশেলফ (Bookshelves)',
  'সকল অন্যান্য ফার্নিচার পণ্য',
];

const BN_POLICIES: Record<
  Exclude<PolicyKey, 'warranty'>,
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  'return-refund': {
    title: 'রিটার্ন ও রিপ্লেসমেন্ট নীতিমালা',
    updated: 'FurniSpot · সর্বজনীন সেবা নীতি',
    sections: [
      {
        heading: '১. ডেলিভারির সময় পণ্য পরীক্ষা',
        body: 'পণ্য গ্রহণের সময় ডেলিভারি টিমের সামনেই ভালোভাবে পরীক্ষা করে নেওয়ার অনুরোধ করা হচ্ছে। কোনো সমস্যা দেখা গেলে তাৎক্ষণিকভাবে WhatsApp-এ (01619104319) জানান।',
      },
      {
        heading: '২. ২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি',
        body: 'FurniSpot-এর প্রতিটি পণ্যে ২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি রয়েছে। রিপ্লেসমেন্ট প্রক্রিয়া ও বিস্তারিত নীতিমালা FurniSpot কর্তৃপক্ষ সরাসরি নির্ধারণ ও পরিচালনা করে।',
      },
      {
        heading: '৩. সহায়তা ও যোগাযোগ',
        body: 'রিটার্ন বা রিপ্লেসমেন্ট সংক্রান্ত যেকোনো প্রয়োজনে আপনার অর্ডার নম্বরসহ 01619104319 নম্বরে WhatsApp করুন অথবা আমাদের উত্তরা শোরুমে যোগাযোগ করুন।',
      },
      {
        heading: '৪. রিফান্ড প্রক্রিয়া',
        body: 'অগ্রিম পেমেন্ট (bKash/Nagad) করার পর যদি অর্ডার সরবরাহ করা সম্ভব না হয় বা অনুমোদিত রিফান্ড কার্যকর হয়, তবে ৫–৭ কার্যদিবসের মধ্যে একই মাধ্যমে টাকা ফেরত দেওয়া হবে।',
      },
    ],
  },
  privacy: {
    title: 'গোপনীয়তা নীতিমালা (Privacy Policy)',
    updated: 'FurniSpot · সর্বশেষ হালনাগাদ ২০২৫',
    sections: [
      {
        heading: '১. আমরা কী তথ্য সংগ্রহ করি',
        body: 'Google দিয়ে লগইন বা অর্ডার করার সময় শুধু প্রয়োজনীয় তথ্য যেমন: নাম, মোবাইল/WhatsApp নম্বর, ডেলিভারি ঠিকানা, জেলা এবং ঐচ্ছিক পেমেন্ট TrxID সংরক্ষণ করা হয়।',
      },
      {
        heading: '২. তথ্যের ব্যবহার',
        body: 'আপনার তথ্য কেবল অর্ডার কনফার্মেশন, ডেলিভারি সমন্বয়, ওয়ারেন্টি সেবা এবং গ্রাহক সহায়তার কাজে ব্যবহৃত হয়। আমরা কোনো তৃতীয় পক্ষের কাছে গ্রাহকের তথ্য বিক্রি বা শেয়ার করি না।',
      },
      {
        heading: '৩. তথ্যের নিরাপত্তা',
        body: 'অর্ডার এবং প্রোফাইল তথ্য নিরাপদ Firebase Firestore সিস্টেমে সংরক্ষিত থাকে। কেবল সংশ্লিষ্ট গ্রাহক এবং অনুমোদিত FurniSpot অ্যাডমিন ছাড়া কেউ এই ব্যক্তিগত তথ্য দেখতে পারেন না।',
      },
      {
        heading: '৪. তথ্য সংশোধন বা মুছে ফেলার অনুরোধ',
        body: 'আপনার তথ্য হালনাগাদ বা মুছে ফেলতে চাইলে 01619104319 নম্বরে WhatsApp করুন অথবা furnispot913@gmail.com ঠিকানায় ইমেইল করুন।',
      },
    ],
  },
  terms: {
    title: 'শর্তাবলি (Terms & Conditions)',
    updated: 'FurniSpot · সর্বশেষ হালনাগাদ ২০২৫',
    sections: [
      {
        heading: '১. মূল্য ও স্টক',
        body: 'ওয়েবসাইটের সকল পণ্যের মূল্য বাংলাদেশি টাকায় (BDT) দেখানো হয়। FurniSpot যেকোনো সময় স্টক ও অফার মূল্য পরিবর্তন করার অধিকার রাখে; তবে নিশ্চিতকৃত অর্ডারে অর্ডারের সময়ের মূল্যই প্রযোজ্য থাকবে।',
      },
      {
        heading: '২. অর্ডার নিশ্চিতকরণ',
        body: 'Cash on Delivery, bKash অথবা Nagad-এর মাধ্যমে করা প্রতিটি অর্ডার শুরুতে Pending অবস্থায় থাকে। আমাদের উত্তরা টিম ফোন বা WhatsApp-এ যাচাই করার পর অর্ডার কনফার্ম করা হয়।',
      },
      {
        heading: '৩. ডেলিভারি সময়সীমা',
        body: 'ঢাকা সিটিতে আনুমানিক ১–২ দিন, পার্শ্ববর্তী এলাকায় ২–৩ দিন এবং ঢাকার বাইরে ৩–৬ দিন সময় লাগে। প্রাকৃতিক দুর্যোগ বা পরিবহন জটিলতায় সময় কিছুটা পরিবর্তিত হতে পারে।',
      },
      {
        heading: '৪. ২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি',
        body: 'FurniSpot-এর সকল ফার্নিচার পণ্যে ২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি প্রযোজ্য। বিস্তারিত রিপ্লেসমেন্ট নীতিমালা ও প্রক্রিয়া সরাসরি FurniSpot কর্তৃপক্ষ কর্তৃক নির্ধারিত হবে।',
      },
    ],
  },
};

export function PolicyModal({ policyKey, onClose }: PolicyModalProps) {
  useEffect(() => {
    if (!policyKey) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [policyKey, onClose]);

  if (!policyKey) return null;

  if (policyKey === 'warranty') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="warranty-policy-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/65 backdrop-blur-[2px] p-4"
        onClick={onClose}
      >
        <div
          className="w-full max-w-2xl max-h-[90vh] bg-[#FFFFFF] border border-[#E5DFD5] flex flex-col overflow-hidden font-bn"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-6 py-5 border-b border-[#E5DFD5] bg-[#171614] text-[#FAF8F4] flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#967447]/25 border border-[#C8A670]/50 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#E8DAC2]" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="warranty-policy-title"
                  className="font-bn-serif text-2xl font-semibold text-white"
                >
                  ওয়ারেন্টি নীতিমালা
                </h2>
                <p className="text-xs text-[#E8DAC2]">
                  FurniSpot-এর প্রতিটি পণ্যে ২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="বন্ধ করুন"
              className="w-9 h-9 inline-flex items-center justify-center hover:bg-white/10"
            >
              <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            <div className="bg-[#FAF8F4] border border-[#E5DFD5] p-5 space-y-2">
              <p className="text-xs font-semibold text-[#967447]">সর্বজনীন ওয়ারেন্টি নিশ্চয়তা</p>
              <p className="font-bn-serif text-2xl font-semibold text-[#171614]">
                ২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি
              </p>
              <p className="text-sm text-[#544F48] leading-[1.85]">
                FurniSpot থেকে কেনা প্রতিটি ফার্নিচার পণ্যে কোনো উপাদানগত ভেদাভেদ ছাড়াই সমানভাবে <strong>২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি</strong> প্রযোজ্য। এটি বর্তমান ও ভবিষ্যতের সকল পণ্যের ক্ষেত্রেই কার্যকর।
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-bn-serif text-lg font-semibold text-[#171614]">
                যে সকল পণ্যে এই ওয়ারেন্টি প্রযোজ্য
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#4F4A43]">
                {COVERED_CATEGORIES.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2.5 px-3.5 py-2.5 bg-[#FAF8F4] border border-[#EFEAE0]"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#967447] shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#E5DFD5]">
              <h3 className="font-bn-serif text-lg font-semibold text-[#171614]">
                বিস্তারিত রিপ্লেসমেন্ট নীতিমালা ও সেবা গ্রহণ
              </h3>
              <p className="text-sm text-[#544F48] leading-[1.85]">
                রিপ্লেসমেন্ট প্রক্রিয়া, সময়সীমা এবং বিস্তারিত নীতিমালা সরাসরি FurniSpot কর্তৃপক্ষ নির্ধারণ করবে। ওয়ারেন্টি সেবা নিতে বা বিস্তারিত জানতে আপনার অর্ডার নম্বরসহ আমাদের WhatsApp সাপোর্ট ডেস্কে যোগাযোগ করুন।
              </p>
            </div>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Hello FurniSpot! I would like to know more about the 2-year replacement warranty policy.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 bg-[#1B4D34] hover:bg-[#153D29] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>
                ওয়ারেন্টি সাপোর্ট · <span className="font-sans tabular-nums">{WHATSAPP_DISPLAY}</span>
              </span>
            </a>
          </div>

          <div className="px-6 py-4 border-t border-[#E5DFD5] bg-[#FAF8F4] flex justify-end shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-6 bg-[#171614] text-[#FAF8F4] text-xs font-semibold hover:bg-[#967447] transition-colors"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      </div>
    );
  }

  const doc = BN_POLICIES[policyKey];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/60 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] bg-[#FFFFFF] border border-[#E5DFD5] flex flex-col overflow-hidden font-bn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E5DFD5] bg-[#FAF8F4] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 id="policy-title" className="font-bn-serif text-2xl font-semibold text-[#171614]">
              {doc.title}
            </h2>
            <p className="text-xs text-[#686259] mt-0.5">{doc.updated}</p>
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

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {doc.sections.map((section) => (
            <div key={section.heading} className="space-y-1.5">
              <h3 className="font-bn-serif text-lg font-semibold text-[#171614]">
                {section.heading}
              </h3>
              <p className="text-sm text-[#544F48] leading-[1.85]">{section.body}</p>
            </div>
          ))}
        </div>

        <div className="px-6 py-4 border-t border-[#E5DFD5] bg-[#FAF8F4] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-6 bg-[#171614] text-[#FAF8F4] text-xs font-semibold hover:bg-[#967447] transition-colors"
          >
            বুঝেছি
          </button>
        </div>
      </div>
    </div>
  );
}
