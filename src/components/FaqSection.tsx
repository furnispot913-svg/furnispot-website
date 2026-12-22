import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const BN_FAQS = [
  {
    q: 'আপনারা কি সারা বাংলাদেশে ডেলিভারি করেন?',
    a: 'হ্যাঁ, আমাদের উত্তরা, ঢাকা শোরুম থেকে সারা বাংলাদেশে নিরাপদ হোম ডেলিভারি দেওয়া হয়। ঢাকা সিটির ভেতরে ১–২ দিন (৳800), ঢাকার পার্শ্ববর্তী এলাকায় ২–৩ দিন (৳1,000) এবং ঢাকার বাইরে ৩–৬ দিনে (৳1,300–৳1,500) ডেলিভারি সম্পন্ন হয়। ৳50,000 বা তার বেশি অর্ডারে ডেলিভারি সম্পূর্ণ ফ্রি।',
  },
  {
    q: 'ক্যাশ অন ডেলিভারি (Cash on Delivery) কীভাবে কাজ করে?',
    a: 'অর্ডার করার পর ফার্নিচার আপনার বাসায় পৌঁছালে আপনি পণ্যটি ভালোভাবে দেখে-শুনে মূল্য পরিশোধ করতে পারবেন। চাইলে চেকআউটের সময় bKash Personal (01811678449) অথবা Nagad Personal (01864876134)-এ পেমেন্ট করে TrxID দিতে পারবেন।',
  },
  {
    q: 'FurniSpot-এর পণ্যে কী ধরনের ওয়ারেন্টি দেওয়া হয়?',
    a: 'FurniSpot-এর প্রতিটি পণ্যে — কাঠ, প্লাস্টিক, মেটাল, চেয়ার, ডাইনিং সেট, টেবিল, বুকশেলফসহ সকল ফার্নিচারে — ২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি দেওয়া হয়। বিস্তারিত রিপ্লেসমেন্ট নীতিমালা সরাসরি FurniSpot কর্তৃপক্ষ নির্ধারণ করে; জানতে WhatsApp করুন (01619104319) অথবা “ওয়ারেন্টি নীতিমালা” দেখুন।',
  },
  {
    q: 'আমি কি পছন্দের রঙ বা সাইজ কাস্টমাইজ করতে পারব?',
    a: 'অবশ্যই। আমাদের অনেক ডাইনিং সেট, রিডিং টেবিল এবং টি টেবিল আপনার চাহিদামতো রঙ ও সাইজে তৈরি করা যায়। বিস্তারিত জানতে WhatsApp-এ (01619104319) যোগাযোগ করুন।',
  },
  {
    q: 'FurniSpot-এর শোরুম কোথায় অবস্থিত?',
    a: 'আমাদের শোরুমের ঠিকানা: Akij School (2 No Gate), Dhorongar Tag Bazar, Turag, Uttara Dhaka। আসার আগে নির্দিষ্ট মডেলের স্টক নিশ্চিত করতে 01619104319 নম্বরে WhatsApp করতে পারেন।',
  },
  {
    q: 'ডেলিভারির সময় কোনো অংশ ক্ষতিগ্রস্ত হলে কী করব?',
    a: 'পণ্য গ্রহণের সময়ই ভালোভাবে পরীক্ষা করে দেখুন। কোনো ত্রুটি দেখা গেলে সাথে সাথে ছবি তুলে WhatsApp-এ (01619104319) জানান। যাচাই সাপেক্ষে আমরা বিনামূল্যে মেরামত, পরিবর্তন বা রিটার্ন সুবিধা দেব।',
  },
];

interface FaqSectionProps {
  onOpenFullFaq?: () => void;
}

export function FaqSection({ onOpenFullFaq }: FaqSectionProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-label="সচরাচর জিজ্ঞাসিত প্রশ্ন"
      className="bg-[#FFFFFF] border-t border-[#E5DFD5] py-16 sm:py-24 font-bn"
    >
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="text-center space-y-2 pb-10 sm:pb-12">
          <p className="text-xs font-medium tracking-[0.06em] text-[#967447]">
            সাধারণ প্রশ্নোত্তর
          </p>
          <h2 className="font-bn-serif text-3xl sm:text-4xl font-semibold text-[#171614] leading-[1.3]">
            আপনার প্রয়োজনীয় কিছু প্রশ্নের উত্তর
          </h2>
        </div>

        <div className="divide-y divide-[#E5DFD5] border-y border-[#E5DFD5]">
          {BN_FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left hover:text-[#967447] transition-colors"
                >
                  <span className="font-bn-serif text-lg sm:text-xl font-medium text-[#171614] leading-snug">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#967447] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm text-[#544F48] leading-[1.85] max-w-[68ch]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {onOpenFullFaq && (
          <div className="pt-8 text-center">
            <button
              type="button"
              onClick={onOpenFullFaq}
              className="h-10 px-6 border border-[#171614] text-[#171614] hover:bg-[#171614] hover:text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              সব প্রশ্নোত্তর খুঁজুন ও দেখুন (FAQ পেজ)
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
