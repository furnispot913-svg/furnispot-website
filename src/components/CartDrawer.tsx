import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import type { CartItem, Coupon, OrderConfirmation, PaymentMethod } from '../types/store';
import {
  BANGLADESH_DISTRICTS,
  BKASH_NUMBER,
  FREE_DELIVERY_THRESHOLD,
  NAGAD_NUMBER,
  UNIVERSAL_WARRANTY_LABEL,
  buildWhatsAppOrderLink,
  calculateCouponDiscount,
  formatBDT,
  getDeliveryFeeForSubtotal,
  getDistrictOption,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  isOpen: boolean;
  initialStep?: 'bag' | 'checkout';
  user: FirebaseUser | null;
  items: CartItem[];
  onClose: () => void;
  onGoogleSignIn: () => void;
  onOpenWarrantyPolicy: () => void;
  onOpenInvoice: (order: OrderConfirmation) => void;
  onValidateCoupon: (code: string, subtotal: number) => Promise<{
    coupon?: Coupon;
    error?: string;
  }>;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  onOrderConfirmed: (order: OrderConfirmation) => Promise<boolean>;
}

type DrawerStep = 'bag' | 'checkout' | 'receipt';

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cod: 'ক্যাশ অন ডেলিভারি (পণ্য দেখে টাকা দিন)',
  bkash: `bKash Personal (${BKASH_NUMBER})`,
  nagad: `Nagad Personal (${NAGAD_NUMBER})`,
};

export function CartDrawer({
  isOpen,
  initialStep = 'bag',
  user,
  items,
  onClose,
  onGoogleSignIn,
  onOpenWarrantyPolicy,
  onOpenInvoice,
  onValidateCoupon,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
  onOrderConfirmed,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [district, setDistrict] = useState('Dhaka City');
  const [area, setArea] = useState('Uttara');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [trxId, setTrxId] = useState('');

  // Real Firestore Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<OrderConfirmation | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(initialStep === 'checkout' && items.length > 0 ? 'checkout' : 'bag');
    }
  }, [isOpen, initialStep, items.length]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && items.length === 0 && step === 'checkout') {
      setStep('bag');
    }
  }, [isOpen, items.length, step]);

  useEffect(() => {
    if (user?.displayName && !customerName) {
      setCustomerName(user.displayName);
    }
  }, [user, customerName]);

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  // Drop coupon automatically if cart subtotal drops below minimum
  useEffect(() => {
    if (appliedCoupon && subtotal < appliedCoupon.minOrderAmount) {
      setAppliedCoupon(null);
      setCouponError(
        `এই কুপনটির জন্য ন্যূনতম ${formatBDT(appliedCoupon.minOrderAmount)} অর্ডার প্রয়োজন।`
      );
    }
  }, [subtotal, appliedCoupon]);

  if (!isOpen) return null;

  const districtInfo = getDistrictOption(district);
  const discountAmount = appliedCoupon ? calculateCouponDiscount(subtotal, appliedCoupon) : 0;
  const qualifiesForFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = items.length === 0 ? 0 : getDeliveryFeeForSubtotal(subtotal, district);
  const total = Math.max(0, subtotal - discountAmount + deliveryFee);
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPercent = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  const handleClose = () => {
    if (step === 'receipt') {
      setStep('bag');
      setReceipt(null);
    }
    onClose();
  };

  const handleApplyCoupon = async () => {
    const clean = couponInput.trim().toUpperCase();
    if (!clean) {
      setCouponError('অনুগ্রহ করে একটি কুপন কোড লিখুন।');
      return;
    }
    setCouponError('');
    setCheckingCoupon(true);
    try {
      const result = await onValidateCoupon(clean, subtotal);
      if (result.coupon) {
        setAppliedCoupon(result.coupon);
        setCouponInput(result.coupon.code);
        setCouponError('');
      } else {
        setAppliedCoupon(null);
        setCouponError(result.error || 'অবৈধ বা মেয়াদোত্তীর্ণ কুপন কোড।');
      }
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('অর্ডার নিশ্চিত করতে অনুগ্রহ করে আগে Google দিয়ে লগইন করুন।');
      return;
    }
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setError('অনুগ্রহ করে আপনার পুরো নাম, মোবাইল নম্বর ও সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন।');
      return;
    }
    if ((paymentMethod === 'bkash' || paymentMethod === 'nagad') && !trxId.trim()) {
      setError(
        `অনুগ্রহ করে আপনার ${paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} Transaction ID (TrxID) লিখুন।`
      );
      return;
    }
    setError('');
    const orderNumber = `FS-${Math.floor(1000 + Math.random() * 9000)}`;
    const cityLabel = area.trim() ? `${area.trim()}, ${district}` : district;
    const newReceipt: OrderConfirmation = {
      orderNumber,
      customerName: customerName.trim(),
      phone: phone.trim(),
      whatsappNumber: whatsappNumber.trim() || phone.trim(),
      address: address.trim(),
      district,
      area: area.trim() || undefined,
      city: cityLabel,
      paymentMethod,
      trxId: paymentMethod !== 'cod' ? trxId.trim() : undefined,
      couponCode: appliedCoupon && discountAmount > 0 ? appliedCoupon.code : undefined,
      discountAmount: appliedCoupon && discountAmount > 0 ? discountAmount : undefined,
      items: [...items],
      subtotal,
      deliveryFee,
      total,
      status: 'Pending',
      placedAt: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };
    setSubmitting(true);
    try {
      const saved = await onOrderConfirmed(newReceipt);
      if (!saved) {
        setError('দুঃখিত, অর্ডারটি সার্ভারে সংরক্ষণ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন অথবা WhatsApp-এ (01619104319) অর্ডার করুন।');
        return;
      }
      setReceipt(newReceipt);
      setStep('receipt');
      onClearBag();
      setAppliedCoupon(null);
      setCouponInput('');
      setPhone('');
      setWhatsappNumber('');
      setAddress('');
      setTrxId('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="শপিং ব্যাগ এবং চেকআউট"
      className="fixed inset-0 z-50 flex justify-end bg-[#171614]/55 backdrop-blur-[2px]"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-[#FFFFFF] h-full flex flex-col border-l border-[#E5DFD5] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E5DFD5] flex items-center justify-between gap-3 shrink-0 bg-[#FAF8F4]">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="ব্যাগে ফিরে যান"
                className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#EFEAE0]"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <h2 className="font-bn-serif text-2xl font-semibold text-[#171614]">
              {step === 'bag' && 'শপিং ব্যাগ'}
              {step === 'checkout' && 'চেকআউট'}
              {step === 'receipt' && 'অর্ডার গ্রহণ করা হয়েছে'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="ব্যাগ বন্ধ করুন"
            className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#EFEAE0]"
          >
            <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'bag' && (
            <>
              {items.length === 0 ? (
                <div className="font-bn h-full flex flex-col items-center justify-center text-center py-12">
                  <p className="font-bn-serif text-2xl font-semibold text-[#171614]">
                    আপনার ব্যাগটি এখন খালি
                  </p>
                  <p className="text-xs text-[#686259] mt-2 max-w-[30ch] leading-relaxed">
                    আপনার স্বপ্নের ঘর সাজাতে আমাদের আধুনিক ডাইনিং সেট, রিডিং টেবিল ও টি টেবিল কালেকশন ঘুরে দেখুন।
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-6 h-10 px-6 bg-[#171614] text-[#FAF8F4] text-xs font-semibold hover:bg-[#967447] transition-colors"
                  >
                    কালেকশন দেখুন
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="pb-4 border-b border-[#E5DFD5] font-bn">
                    <p className="text-xs text-[#4F4A43] mb-2">
                      {qualifiesForFreeDelivery ? (
                        'অভিনন্দন! সারা বাংলাদেশে ফ্রি ডেলিভারি আনলক হয়েছে।'
                      ) : (
                        <>
                          আর মাত্র{' '}
                          <span className="font-sans font-semibold tabular-nums text-[#171614]">
                            {formatBDT(remainingForFree)}
                          </span>{' '}
                          যোগ করলে পাচ্ছেন ফ্রি ডেলিভারি।
                        </>
                      )}
                    </p>
                    <div className="h-1 w-full bg-[#EFEAE0] overflow-hidden">
                      <div
                        className="h-full bg-[#967447] transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Universal Warranty Badge in Shopping Bag */}
                  <button
                    type="button"
                    onClick={onOpenWarrantyPolicy}
                    className="font-bn w-full px-3.5 py-2.5 bg-[#FAF8F4] border border-[#DED7CB] hover:border-[#967447] flex items-center justify-between gap-2 text-xs transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 font-semibold text-[#171614]">
                      <ShieldCheck className="w-4 h-4 text-[#967447] shrink-0" aria-hidden="true" />
                      <span>{UNIVERSAL_WARRANTY_LABEL}</span>
                    </span>
                    <span className="text-[11px] text-[#967447] underline shrink-0">
                      নীতিমালা
                    </span>
                  </button>

                  <ul className="divide-y divide-[#E5DFD5]">
                    {items.map((item) => (
                      <li key={item.key} className="py-4 first:pt-0 flex gap-4">
                        <ResilientImage
                          src={item.image}
                          alt={item.name}
                          fallbackTitle={item.name}
                          className="w-20 h-20 object-cover bg-[#F2EDE4] border border-[#E5DFD5] shrink-0"
                        />
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-serif text-base font-medium text-[#171614] truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-[#686259] truncate">
                                {item.variantLabel}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`${item.name} সরিয়ে ফেলুন`}
                              className="p-1 text-[#8A8277] hover:text-[#8B2626]"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            <div className="inline-flex items-center border border-[#DED7CB] h-8">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, -1)}
                                aria-label="সংখ্যা কমান"
                                className="w-8 h-full inline-flex items-center justify-center hover:bg-[#FAF8F4]"
                              >
                                <Minus className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <span className="w-7 text-center text-xs font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, 1)}
                                aria-label="সংখ্যা বাড়ান"
                                className="w-8 h-full inline-flex items-center justify-center hover:bg-[#FAF8F4]"
                              >
                                <Plus className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>
                            <p className="text-sm font-semibold text-[#171614] tabular-nums">
                              {formatBDT(item.unitPrice * item.quantity)}
                            </p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Real Coupon Entry in Bag */}
                  <div className="pt-4 border-t border-[#E5DFD5] space-y-2 font-bn">
                    <label
                      htmlFor="bag-coupon"
                      className="text-xs font-semibold text-[#171614] inline-flex items-center gap-1.5"
                    >
                      <Tag className="w-3.5 h-3.5 text-[#967447]" aria-hidden="true" />
                      <span>ডিসকাউন্ট কুপন কোড (থাকলে লিখুন)</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="bag-coupon"
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="কুপন কোড লিখুন"
                        disabled={Boolean(appliedCoupon)}
                        className="font-sans uppercase flex-1 h-10 px-3 text-xs bg-white border border-[#DED7CB] disabled:bg-[#FAF8F4]"
                      />
                      {appliedCoupon ? (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedCoupon(null);
                            setCouponInput('');
                            setCouponError('');
                          }}
                          className="h-10 px-4 text-xs font-semibold border border-[#EBD1D1] text-[#8B2626] bg-[#FDF5F5] hover:bg-[#F9E3E3]"
                        >
                          সরিয়ে নিন
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={checkingCoupon}
                          onClick={handleApplyCoupon}
                          className="h-10 px-4 text-xs font-semibold bg-[#171614] text-[#FAF8F4] hover:bg-[#967447] disabled:opacity-50 transition-colors"
                        >
                          {checkingCoupon ? 'যাচাই...' : 'প্রয়োগ করুন'}
                        </button>
                      )}
                    </div>
                    {appliedCoupon && (
                      <p className="text-[11px] text-[#1B4D34] font-medium">
                        কুপন <strong>{appliedCoupon.code}</strong> প্রয়োগ হয়েছে — ছাড়{' '}
                        <span className="font-sans tabular-nums">{formatBDT(discountAmount)}</span>
                      </p>
                    )}
                    {couponError && (
                      <p className="text-[11px] text-[#8B2626]">{couponError}</p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form
              id="furnispot-checkout-form"
              onSubmit={handleSubmitOrder}
              className="space-y-4 font-bn"
            >
              {error && (
                <p
                  role="alert"
                  className="text-xs text-[#8B2626] bg-[#FDF5F5] border border-[#EBD1D1] p-3"
                >
                  {error}
                </p>
              )}

              <div>
                <label htmlFor="co-name" className="block text-xs font-semibold text-[#171614] mb-1.5">
                  পূর্ণ নাম *
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="আপনার পুরো নাম লিখুন"
                  className="w-full h-11 px-3.5 text-sm bg-white border border-[#DED7CB] focus-visible:outline-2 focus-visible:outline-[#171614]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="co-phone" className="block text-xs font-semibold text-[#171614] mb-1.5">
                    মোবাইল নম্বর *
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="font-sans w-full h-11 px-3.5 text-sm bg-white border border-[#DED7CB] focus-visible:outline-2 focus-visible:outline-[#171614]"
                  />
                </div>
                <div>
                  <label htmlFor="co-wa" className="block text-xs font-semibold text-[#171614] mb-1.5">
                    WhatsApp নম্বর
                  </label>
                  <input
                    id="co-wa"
                    type="tel"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="একই হলে খালি রাখুন"
                    className="font-sans w-full h-11 px-3.5 text-sm bg-white border border-[#DED7CB] focus-visible:outline-2 focus-visible:outline-[#171614]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="co-district" className="block text-xs font-semibold text-[#171614] mb-1.5">
                    জেলা নির্বাচন করুন *
                  </label>
                  <select
                    id="co-district"
                    value={district}
                    onChange={(e) => {
                      setDistrict(e.target.value);
                      const next = getDistrictOption(e.target.value);
                      setArea(next.suggestedAreas[0] || '');
                    }}
                    className="font-sans w-full h-11 px-3 text-sm bg-white border border-[#DED7CB] focus-visible:outline-2 focus-visible:outline-[#171614]"
                  >
                    {BANGLADESH_DISTRICTS.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name} ({formatBDT(d.deliveryFee)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="co-area" className="block text-xs font-semibold text-[#171614] mb-1.5">
                    এলাকা / থানা
                  </label>
                  <input
                    id="co-area"
                    type="text"
                    list="co-area-suggestions"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="উত্তরা, মিরপুর, ..."
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#DED7CB] focus-visible:outline-2 focus-visible:outline-[#171614]"
                  />
                  {districtInfo.suggestedAreas.length > 0 && (
                    <datalist id="co-area-suggestions">
                      {districtInfo.suggestedAreas.map((a) => (
                        <option key={a} value={a} />
                      ))}
                    </datalist>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="co-address" className="block text-xs font-semibold text-[#171614] mb-1.5">
                  সম্পূর্ণ ডেলিভারি ঠিকানা *
                </label>
                <textarea
                  id="co-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="বাসা নং, রোড নং, সেক্টর/ব্লক, ফ্লোর"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DED7CB] focus-visible:outline-2 focus-visible:outline-[#171614] resize-none"
                />
              </div>

              {/* Coupon box inside Checkout too */}
              <div className="p-3.5 bg-[#FAF8F4] border border-[#E5DFD5] space-y-2">
                <label
                  htmlFor="co-coupon"
                  className="text-xs font-semibold text-[#171614] inline-flex items-center gap-1.5"
                >
                  <Tag className="w-3.5 h-3.5 text-[#967447]" aria-hidden="true" />
                  <span>কুপন কোড (ঐচ্ছিক)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    id="co-coupon"
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="কুপন কোড লিখুন"
                    disabled={Boolean(appliedCoupon)}
                    className="font-sans uppercase flex-1 h-9 px-3 text-xs bg-white border border-[#DED7CB] disabled:bg-[#F2EDE4]"
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon(null);
                        setCouponInput('');
                        setCouponError('');
                      }}
                      className="h-9 px-3 text-[11px] font-semibold border border-[#EBD1D1] text-[#8B2626] bg-white"
                    >
                      সরিয়ে নিন
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={checkingCoupon}
                      onClick={handleApplyCoupon}
                      className="h-9 px-3 text-[11px] font-semibold bg-[#171614] text-white hover:bg-[#967447] disabled:opacity-50"
                    >
                      {checkingCoupon ? 'যাচাই...' : 'প্রয়োগ'}
                    </button>
                  )}
                </div>
                {appliedCoupon && (
                  <p className="text-[11px] text-[#1B4D34]">
                    সফলভাবে প্রয়োগ হয়েছে: {appliedCoupon.code} (-{formatBDT(discountAmount)})
                  </p>
                )}
                {couponError && <p className="text-[11px] text-[#8B2626]">{couponError}</p>}
              </div>

              {/* Mini Order Summary inside Checkout */}
              <div className="p-3.5 bg-[#FAF8F4] border border-[#E5DFD5] space-y-1.5 text-xs">
                <p className="font-semibold text-[#171614] mb-1">পণ্য সংক্ষেপ ({items.length})</p>
                {items.map((item) => (
                  <div key={item.key} className="flex justify-between gap-2 text-[#544F48]">
                    <span className="truncate font-sans">
                      {item.quantity} × {item.name}
                    </span>
                    <span className="font-sans tabular-nums shrink-0 font-medium text-[#171614]">
                      {formatBDT(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
                <p className="text-[11px] text-[#967447] pt-1">
                  আনুমানিক ডেলিভারি সময়: {districtInfo.eta} ({district})
                </p>
                <div className="pt-2 mt-1 border-t border-[#E5DFD5] flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#171614]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#967447] shrink-0" aria-hidden="true" />
                    <span>{UNIVERSAL_WARRANTY_LABEL}</span>
                  </span>
                  <button
                    type="button"
                    onClick={onOpenWarrantyPolicy}
                    className="text-[11px] text-[#967447] underline"
                  >
                    নীতিমালা
                  </button>
                </div>
              </div>

              {/* Payment Options */}
              <div className="pt-1 space-y-2.5">
                <p className="text-xs font-semibold text-[#171614]">পেমেন্ট পদ্ধতি</p>

                <div className="space-y-2">
                  <label
                    className={`flex items-start gap-2.5 p-3.5 border cursor-pointer transition-colors ${
                      paymentMethod === 'cod'
                        ? 'border-[#171614] bg-[#FAF8F4]'
                        : 'border-[#E5DFD5] bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="mt-0.5 accent-[#171614]"
                    />
                    <div className="text-xs">
                      <p className="font-semibold text-[#171614]">ক্যাশ অন ডেলিভারি</p>
                      <p className="text-[#686259]">পণ্য হাতে পেয়ে দেখে টাকা পরিশোধ করুন</p>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-2.5 p-3.5 border cursor-pointer transition-colors ${
                      paymentMethod === 'bkash'
                        ? 'border-[#171614] bg-[#FAF8F4]'
                        : 'border-[#E5DFD5] bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'bkash'}
                      onChange={() => setPaymentMethod('bkash')}
                      className="mt-0.5 accent-[#171614]"
                    />
                    <div className="text-xs">
                      <p className="font-semibold text-[#171614]">bKash (বিকাশ)</p>
                      <p className="text-[#686259] font-sans tabular-nums">
                        Personal: <strong className="text-[#171614]">{BKASH_NUMBER}</strong>
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-2.5 p-3.5 border cursor-pointer transition-colors ${
                      paymentMethod === 'nagad'
                        ? 'border-[#171614] bg-[#FAF8F4]'
                        : 'border-[#E5DFD5] bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'nagad'}
                      onChange={() => setPaymentMethod('nagad')}
                      className="mt-0.5 accent-[#171614]"
                    />
                    <div className="text-xs">
                      <p className="font-semibold text-[#171614]">Nagad (নগদ)</p>
                      <p className="text-[#686259] font-sans tabular-nums">
                        Personal: <strong className="text-[#171614]">{NAGAD_NUMBER}</strong>
                      </p>
                    </div>
                  </label>
                </div>

                {(paymentMethod === 'bkash' || paymentMethod === 'nagad') && (
                  <div className="pt-1 space-y-1.5">
                    <label htmlFor="co-trx" className="block text-xs font-semibold text-[#171614]">
                      {paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} Transaction ID (TrxID) *
                    </label>
                    <input
                      id="co-trx"
                      type="text"
                      required
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      placeholder="যেমন: BL93X8KQ2M"
                      className="font-sans w-full h-11 px-3.5 text-sm bg-white border border-[#DED7CB] focus-visible:outline-2 focus-visible:outline-[#171614]"
                    />
                    <p className="text-[11px] text-[#686259]">
                      অর্ডারটি “Pending” হিসেবে সেভ হবে; আমাদের টিম TrxID যাচাই করে আপনাকে ফোন করবে।
                    </p>
                  </div>
                )}
              </div>
            </form>
          )}

          {step === 'receipt' && receipt && (
            <div className="space-y-5 py-2 font-bn">
              <div className="flex items-start gap-3 pb-4 border-b border-[#E5DFD5]">
                <CheckCircle2 className="w-6 h-6 text-[#1B4D34] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bn-serif text-2xl font-semibold text-[#171614]">
                    আপনার অর্ডারটি সংরক্ষিত হয়েছে
                  </p>
                  <p className="text-xs text-[#686259] mt-0.5 font-sans">
                    Order #{receipt.orderNumber} · {receipt.placedAt} · Status: Pending
                  </p>
                </div>
              </div>

              <div className="space-y-1 text-sm">
                <p className="font-semibold text-[#171614]">{receipt.customerName}</p>
                <p className="font-sans text-[#686259] tabular-nums">{receipt.phone}</p>
                {receipt.whatsappNumber && receipt.whatsappNumber !== receipt.phone && (
                  <p className="font-sans text-xs text-[#686259] tabular-nums">
                    WhatsApp: {receipt.whatsappNumber}
                  </p>
                )}
                <p className="text-[#686259]">
                  {receipt.address}, {receipt.city}
                </p>
                <p className="text-xs font-medium text-[#967447] pt-1">
                  {PAYMENT_LABELS[receipt.paymentMethod]}
                  {receipt.trxId ? ` · TrxID: ${receipt.trxId}` : ''}
                </p>
              </div>

              <div className="border-t border-[#E5DFD5] pt-4 space-y-2 text-sm">
                {receipt.items.map((item) => (
                  <div key={item.key} className="flex justify-between gap-3 font-sans">
                    <span className="text-[#4F4A43] truncate">
                      {item.quantity} × {item.name}
                    </span>
                    <span className="font-semibold tabular-nums shrink-0">
                      {formatBDT(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
                {receipt.discountAmount && receipt.discountAmount > 0 ? (
                  <div className="flex justify-between text-xs text-[#1B4D34] pt-1">
                    <span>কুপন ছাড় ({receipt.couponCode})</span>
                    <span className="font-sans tabular-nums">-{formatBDT(receipt.discountAmount)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-xs text-[#686259] pt-2 border-t border-[#EFEAE0]">
                  <span>ডেলিভারি চার্জ ({receipt.district || receipt.city})</span>
                  <span className="font-sans tabular-nums">
                    {receipt.deliveryFee === 0 ? 'ফ্রি' : formatBDT(receipt.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E5DFD5] font-semibold text-[#171614]">
                  <span>সর্বমোট</span>
                  <span className="font-sans tabular-nums">{formatBDT(receipt.total)}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => onOpenInvoice(receipt)}
                  className="w-full h-11 border border-[#171614] bg-[#FAF8F4] hover:bg-[#171614] hover:text-white text-[#171614] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>ডিজিটাল ইনভয়েস দেখুন / প্রিন্ট করুন</span>
                </button>

                <a
                  href={buildWhatsAppOrderLink({
                    orderNumber: receipt.orderNumber,
                    customerName: receipt.customerName,
                    phone: receipt.phone,
                    whatsappNumber: receipt.whatsappNumber,
                    address: `${receipt.address}, ${receipt.city}`,
                    paymentMethod: PAYMENT_LABELS[receipt.paymentMethod],
                    trxId: receipt.trxId,
                    couponCode: receipt.couponCode,
                    discountAmount: receipt.discountAmount,
                    itemsSummary: receipt.items.map((i) => `${i.quantity}x ${i.name}`).join(', '),
                    subtotal: receipt.subtotal,
                    deliveryFee: receipt.deliveryFee,
                    total: receipt.total,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 bg-[#1B4D34] hover:bg-[#153D29] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp-এ অর্ডার কনফার্মেশন পাঠান</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (step === 'bag' || step === 'checkout') && (
          <div className="px-6 py-5 border-t border-[#E5DFD5] bg-[#FAF8F4] space-y-4 shrink-0 font-bn">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#686259]">
                <span>উপ-মোট (Subtotal)</span>
                <span className="font-sans tabular-nums text-[#171614]">{formatBDT(subtotal)}</span>
              </div>
              {discountAmount > 0 && appliedCoupon && (
                <div className="flex justify-between text-[#1B4D34]">
                  <span>কুপন ছাড় ({appliedCoupon.code})</span>
                  <span className="font-sans tabular-nums font-medium">
                    -{formatBDT(discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#686259]">
                <span>
                  ডেলিভারি চার্জ {step === 'checkout' ? `(${district})` : ''}
                </span>
                <span className="tabular-nums text-[#171614]">
                  {deliveryFee === 0 ? 'ফ্রি' : <span className="font-sans">{formatBDT(deliveryFee)}</span>}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-[#171614] pt-2 border-t border-[#E5DFD5]">
                <span>সর্বমোট</span>
                <span className="font-sans tabular-nums">{formatBDT(total)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full h-11 bg-[#171614] text-[#FAF8F4] text-sm font-semibold hover:bg-[#967447] transition-colors"
              >
                চেকআউটে এগিয়ে যান
              </button>
            ) : !user ? (
              <button
                type="button"
                onClick={onGoogleSignIn}
                className="w-full h-11 bg-[#171614] text-[#FAF8F4] text-sm font-semibold hover:bg-[#967447] transition-colors"
              >
                অর্ডার করতে Google দিয়ে লগইন করুন
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                form="furnispot-checkout-form"
                className="w-full h-11 bg-[#171614] text-[#FAF8F4] text-sm font-semibold hover:bg-[#967447] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? (
                  'অর্ডার সংরক্ষণ হচ্ছে...'
                ) : (
                  <>
                    অর্ডার নিশ্চিত করুন ·{' '}
                    <span className="font-sans tabular-nums">{formatBDT(total)}</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {step === 'receipt' && (
          <div className="px-6 py-5 border-t border-[#E5DFD5] bg-[#FAF8F4] shrink-0 font-bn">
            <button
              type="button"
              onClick={handleClose}
              className="w-full h-11 bg-[#171614] text-[#FAF8F4] text-sm font-semibold hover:bg-[#967447] transition-colors"
            >
              আরও পণ্য দেখুন
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
