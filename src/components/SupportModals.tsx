import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  FileText,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import type { OrderConfirmation } from '../types/store';
import {
  ORDER_STATUS_BN,
  SHOWROOM_ADDRESS,
  STORE_EMAIL,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
  formatBDT,
} from '../data/catalog';

function useEscape(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const handle = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [isOpen, onClose]);
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

const BN_ASSURANCE_ITEMS = [
  {
    label: 'প্রতিটি পণ্যে ২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি',
    detail: 'কাঠ, প্লাস্টিক, মেটাল, চেয়ার, ডাইনিং সেট, টেবিল, বুকশেলফসহ সকল ফার্নিচারে প্রযোজ্য।',
  },
  {
    label: 'সারা বাংলাদেশে ডেলিভারি',
    detail: 'আমাদের উত্তরা, ঢাকা শোরুম থেকে দেশের প্রতিটি জেলায় নিরাপদ হোম ডেলিভারি।',
  },
  {
    label: 'ক্যাশ অন ডেলিভারি সুবিধা (যেখানে উপলব্ধ)',
    detail: 'পণ্য হাতে পেয়ে দেখে মূল্য পরিশোধের সুবিধা অথবা bKash / Nagad পেমেন্ট।',
  },
  {
    label: 'মানসম্মত ফার্নিচার',
    detail: 'দৈনন্দিন ব্যবহারের জন্য মজবুত ও রুচিশীল ডিজাইনের নির্ভরযোগ্য আসবাবপত্র।',
  },
  {
    label: 'সহজ অর্ডার ব্যবস্থা',
    detail: 'ওয়েবসাইট অথবা সরাসরি WhatsApp-এর মাধ্যমে দ্রুত ও ঝামেলাহীন অর্ডার করুন।',
  },
  {
    label: 'কাস্টমার সাপোর্ট',
    detail: 'যেকোনো তথ্য বা সহায়তায় সরাসরি যোগাযোগ করুন: 01619104319।',
  },
];

const QUICK_TOPICS = [
  { label: 'অর্ডার সংক্রান্ত', text: 'আমার একটি ফার্নিচার অর্ডার করতে/জানতে সহায়তা প্রয়োজন।' },
  { label: 'সাইজ ও পরিমাপ', text: 'আমার ঘরের জন্য কোন সাইজের টেবিল ভালো হবে জানতে চাই।' },
  { label: 'ডেলিভারি সময়', text: 'আমার এলাকায় ডেলিভারি চার্জ ও সময় জানতে চাই।' },
  { label: 'ওয়ারেন্টি সেবা', text: '২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি সম্পর্কে জানতে চাই।' },
  { label: 'কুপন ও অফার', text: 'বর্তমানে কোনো অফার বা ডিসকাউন্ট কুপন আছে কি?' },
];

interface ChatSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChatSupportModal({ isOpen, onClose }: ChatSupportModalProps) {
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  useEscape(isOpen, onClose);
  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const text = [
      'FurniSpot Customer Support',
      phone.trim() ? `Phone: ${phone.trim()}` : null,
      `Message: ${message.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
    setSent(true);
  };

  const resetAndClose = () => {
    setSent(false);
    setPhone('');
    setMessage('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="FurniSpot WhatsApp সাপোর্ট"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:justify-end bg-[#171614]/45 backdrop-blur-[1px] p-0 sm:p-6"
      onClick={resetAndClose}
    >
      <div
        className="w-full sm:max-w-sm bg-white overflow-hidden border border-[#E5DFD5] shadow-2xl font-bn animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#171614] text-[#FAF8F4] px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-5 h-5 text-[#C8A670]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold leading-tight font-sans">FurniSpot Support</p>
              <p className="text-[11px] text-[#E8DAC2] font-sans tabular-nums">{WHATSAPP_DISPLAY}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="চ্যাট বন্ধ করুন"
            className="w-8 h-8 hover:bg-white/10 inline-flex items-center justify-center"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-[#686259]">দ্রুত বিষয় নির্বাচন করুন:</p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TOPICS.map((topic) => (
                <button
                  key={topic.label}
                  type="button"
                  onClick={() => setMessage(topic.text)}
                  className="px-2.5 py-1 text-[11px] bg-[#FAF8F4] border border-[#DED7CB] hover:border-[#171614] text-[#171614] transition-colors"
                >
                  {topic.label}
                </button>
              ))}
            </div>
          </div>

          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              'Hello FurniSpot! I would like to know more about your furniture.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-11 bg-[#1B4D34] hover:bg-[#153D29] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>সরাসরি WhatsApp-এ চ্যাট করুন</span>
          </a>

          <div className="border-t border-[#E5DFD5] pt-3">
            {sent ? (
              <div className="space-y-2 py-2 text-center">
                <CheckCircle2 className="w-7 h-7 text-[#1B4D34] mx-auto" aria-hidden="true" />
                <p className="text-sm font-semibold text-[#171614]">WhatsApp খোলা হয়েছে</p>
                <p className="text-xs text-[#686259]">
                  আমাদের উত্তরা শোরুম টিম দ্রুত আপনার বার্তার উত্তর দেবে।
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-[#686259]">
                  <Phone className="w-3.5 h-3.5 text-[#967447]" aria-hidden="true" />
                  <span className="truncate font-sans">{STORE_EMAIL}</span>
                </div>

                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="আপনার ফোন নম্বর (ঐচ্ছিক)"
                  className="w-full h-10 px-3 text-sm bg-white border border-[#DED7CB] focus-visible:outline-2 focus-visible:outline-[#171614]"
                />

                <textarea
                  rows={2}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="আপনার প্রশ্ন বা পছন্দের ফার্নিচারের নাম লিখুন..."
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DED7CB] focus-visible:outline-2 focus-visible:outline-[#171614] resize-none"
                />

                <button
                  type="submit"
                  className="w-full h-10 bg-[#171614] text-[#FAF8F4] text-xs font-semibold hover:bg-[#967447] transition-colors"
                >
                  WhatsApp-এ বার্তা পাঠান
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface AccountOrdersModalProps {
  isOpen: boolean;
  user: FirebaseUser | null;
  isAdmin: boolean;
  orders: OrderConfirmation[];
  onClose: () => void;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  onOpenAdmin: () => void;
  onOpenInvoice: (order: OrderConfirmation) => void;
}

export function AccountOrdersModal({
  isOpen,
  user,
  isAdmin,
  orders,
  onClose,
  onGoogleSignIn,
  onSignOut,
  onOpenAdmin,
  onOpenInvoice,
}: AccountOrdersModalProps) {
  useEscape(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="অ্যাকাউন্ট এবং অর্ডারসমূহ"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#171614]/55 backdrop-blur-[1px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[88vh] overflow-y-auto bg-white border border-[#E5DFD5] font-bn animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E5DFD5] flex items-center justify-between sticky top-0 bg-[#FAF8F4] z-10">
          <h2 className="font-bn-serif text-xl font-semibold text-[#171614]">
            আমার অ্যাকাউন্ট ও অর্ডারসমূহ
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#EFEAE0]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {user ? (
            <div className="bg-[#FAF8F4] border border-[#E5DFD5] p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'User'}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover shrink-0 border border-[#E5DFD5]"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#171614] text-white flex items-center justify-center font-bold shrink-0">
                      {(user.displayName || user.email || 'U')[0].toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#171614] truncate">
                      {user.displayName || 'গ্রাহক'}
                    </p>
                    <p className="font-sans text-xs text-[#686259] truncate">{user.email}</p>
                    {isAdmin && (
                      <p className="text-[11px] font-semibold text-[#967447] mt-0.5">
                        স্টোর অ্যাডমিন
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onSignOut}
                  className="h-9 px-3 text-xs font-semibold text-[#8B2626] bg-white border border-[#EBD1D1] hover:bg-[#FDF5F5] inline-flex items-center gap-1.5 shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>লগআউট</span>
                </button>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdmin();
                  }}
                  className="w-full h-10 bg-[#171614] text-[#FAF8F4] text-xs font-semibold hover:bg-[#967447] transition-colors"
                >
                  FurniSpot অ্যাডমিন প্যানেল খুলুন
                </button>
              )}
            </div>
          ) : (
            <div className="bg-[#FAF8F4] border border-[#E5DFD5] p-5 text-center space-y-3">
              <p className="font-bn-serif text-xl font-semibold text-[#171614]">
                FurniSpot-এ লগইন করুন
              </p>
              <p className="text-xs text-[#686259] leading-relaxed">
                Google দিয়ে লগইন করুন — আপনার অর্ডার হিস্ট্রি, স্ট্যাটাস নোটিফিকেশন ও ডিজিটাল ইনভয়েস সবসময় সংরক্ষিত থাকবে।
              </p>
              <button
                type="button"
                onClick={onGoogleSignIn}
                className="w-full h-11 bg-white border border-[#DED7CB] hover:border-[#171614] text-[#171614] text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors"
              >
                <GoogleIcon />
                <span>Google দিয়ে এগিয়ে যান</span>
              </button>
            </div>
          )}

          <div className="bg-[#FAF8F4] border border-[#E5DFD5] p-4 flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[#967447] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs text-[#544F48] space-y-0.5">
              <p className="font-semibold text-[#171614]">উত্তরা শোরুম</p>
              <p className="font-sans">{SHOWROOM_ADDRESS}</p>
              <p className="font-sans tabular-nums">WhatsApp: {WHATSAPP_DISPLAY}</p>
            </div>
          </div>

          {user && (
            <div>
              <p className="text-xs font-semibold text-[#686259] mb-3">
                {isAdmin
                  ? `সকল অর্ডার (${orders.length})`
                  : `আমার অর্ডারসমূহ (${orders.length})`}
              </p>

              {orders.length === 0 ? (
                <div className="text-center py-8 border border-[#E5DFD5] bg-[#FAF8F4]">
                  <Package className="w-7 h-7 text-[#8A8277] mx-auto mb-2 stroke-[1.5]" aria-hidden="true" />
                  <p className="text-sm font-medium text-[#171614]">এখনো কোনো অর্ডার নেই</p>
                  <p className="text-xs text-[#686259] mt-1">
                    আপনার অর্ডারগুলো এখানে দেখা যাবে।
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => {
                    const statusMeta = ORDER_STATUS_BN[order.status] ?? ORDER_STATUS_BN.Pending;
                    return (
                      <div
                        key={order.orderNumber}
                        className="border border-[#E5DFD5] p-4 space-y-2.5 bg-white"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-sans text-sm font-bold text-[#171614]">
                            Order #{order.orderNumber}
                          </span>
                          <span className={`px-2 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}>
                            {statusMeta.label}
                          </span>
                        </div>
                        <p className="font-sans text-xs text-[#686259]">
                          {order.placedAt} · {order.paymentMethod.toUpperCase()} · {order.city}
                        </p>
                        <p className="text-xs text-[#544F48]">{statusMeta.messageBn}</p>
                        {order.adminNote && (
                          <p className="text-xs text-[#745834] bg-[#FAF8F4] px-2.5 py-1.5 border-l-2 border-[#967447]">
                            আপডেট: {order.adminNote}
                          </p>
                        )}
                        <div className="flex items-center justify-between pt-2 border-t border-[#EFEAE0] text-sm">
                          <div className="flex items-center gap-3">
                            <span className="font-sans font-bold text-[#171614] tabular-nums">
                              {formatBDT(order.total)}
                            </span>
                            {order.discountAmount && order.discountAmount > 0 ? (
                              <span className="text-[11px] text-[#1B4D34]">
                                (-{formatBDT(order.discountAmount)})
                              </span>
                            ) : null}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenInvoice(order);
                            }}
                            className="inline-flex items-center gap-1.5 h-8 px-3 border border-[#DED7CB] hover:border-[#171614] text-xs font-semibold text-[#171614] transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#967447]" aria-hidden="true" />
                            <span>ইনভয়েস</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface AssuranceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AssuranceModal({ isOpen, onClose }: AssuranceModalProps) {
  useEscape(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="FurniSpot মান ও ওয়ারেন্টি নিশ্চয়তা"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/55 backdrop-blur-[1px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-[#E5DFD5] p-6 relative font-bn animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="absolute top-4 right-4 w-9 h-9 inline-flex items-center justify-center hover:bg-[#FAF8F4]"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-full bg-[#171614] text-[#C8A670] inline-flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-bn-serif text-2xl font-semibold text-[#171614]">
              আমাদের প্রতিশ্রুতি
            </h2>
            <p className="text-xs text-[#686259]">মান, ওয়ারেন্টি ও সারা দেশে নির্ভরযোগ্য সেবা</p>
          </div>
        </div>

        <ul className="space-y-3.5">
          {BN_ASSURANCE_ITEMS.map((item) => (
            <li key={item.label} className="pb-3 border-b border-[#EFEAE0] last:border-b-0 last:pb-0">
              <p className="text-sm font-semibold text-[#171614]">{item.label}</p>
              <p className="text-xs text-[#686259] mt-0.5 leading-relaxed">{item.detail}</p>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full h-10 bg-[#171614] text-[#FAF8F4] text-sm font-semibold hover:bg-[#967447] transition-colors"
        >
          বুঝেছি
        </button>
      </div>
    </div>
  );
}
