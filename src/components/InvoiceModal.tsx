import { useEffect } from 'react';
import { MessageCircle, Printer, ShieldCheck, X } from 'lucide-react';
import type { OrderConfirmation } from '../types/store';
import {
  BKASH_NUMBER,
  BRAND_LOGO,
  NAGAD_NUMBER,
  ORDER_STATUS_BN,
  SHOWROOM_ADDRESS,
  STORE_EMAIL,
  UNIVERSAL_WARRANTY_LABEL,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
  formatBDT,
} from '../data/catalog';

interface InvoiceModalProps {
  order: OrderConfirmation | null;
  onClose: () => void;
}

const PAYMENT_LABEL_BN: Record<OrderConfirmation['paymentMethod'], string> = {
  cod: 'ক্যাশ অন ডেলিভারি',
  bkash: `bKash Personal (${BKASH_NUMBER})`,
  nagad: `Nagad Personal (${NAGAD_NUMBER})`,
};

export function InvoiceModal({ order, onClose }: InvoiceModalProps) {
  useEffect(() => {
    if (!order) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [order, onClose]);

  if (!order) return null;

  const statusMeta = ORDER_STATUS_BN[order.status] ?? ORDER_STATUS_BN.Pending;

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello FurniSpot! Regarding my Digital Invoice #${order.orderNumber} (Total: ${formatBDT(order.total)}).`
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/65 backdrop-blur-[2px] p-2 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="furnispot-printable-invoice"
        className="w-full max-w-2xl bg-white border border-[#E5DFD5] shadow-2xl overflow-hidden my-auto animate-modal-in font-bn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar (hidden on print) */}
        <div className="no-print px-5 py-3.5 bg-[#171614] text-[#FAF8F4] flex items-center justify-between gap-3">
          <p className="text-xs font-semibold tracking-wide">
            ডিজিটাল ইনভয়েস · <span className="font-sans">#{order.orderNumber}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="h-8 px-3 bg-[#C8A670] hover:bg-[#D9BA86] text-[#171614] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>প্রিন্ট / PDF সংরক্ষণ</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="ইনভয়েস বন্ধ করুন"
              className="w-8 h-8 inline-flex items-center justify-center hover:bg-white/10"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E5DFD5]">
            <div className="flex items-center gap-3">
              <img
                src={BRAND_LOGO}
                alt="FurniSpot"
                className="w-12 h-12 rounded-full object-cover bg-[#171614] border border-[#967447]/60 shrink-0"
              />
              <div>
                <p className="font-serif text-3xl font-semibold text-[#171614] leading-none">
                  Furni<span className="text-[#967447]">Spot</span>
                </p>
                <p className="font-sans text-[10px] uppercase tracking-[0.14em] text-[#967447] mt-1">
                  Comfort Meets Style
                </p>
                <p className="font-sans text-[11px] text-[#686259] mt-1 max-w-xs">
                  {SHOWROOM_ADDRESS}
                </p>
              </div>
            </div>

            <div className="sm:text-right space-y-1">
              <h2
                id="invoice-title"
                className="font-bn-serif text-2xl font-semibold text-[#171614]"
              >
                ডিজিটাল ইনভয়েস
              </h2>
              <p className="font-sans text-xs font-semibold text-[#171614] tabular-nums">
                Invoice #{order.orderNumber}
              </p>
              <p className="font-sans text-xs text-[#686259]">Date: {order.placedAt}</p>
              <span
                className={`inline-block mt-1 px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
            </div>
          </div>

          {/* Customer & Payment Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-[#FAF8F4] border border-[#EFEAE0] space-y-1">
              <p className="font-semibold text-[#967447] mb-1">গ্রাহকের তথ্য (Bill To)</p>
              <p className="text-sm font-semibold text-[#171614]">{order.customerName}</p>
              <p className="font-sans text-[#544F48] tabular-nums">Phone: {order.phone}</p>
              {order.whatsappNumber && order.whatsappNumber !== order.phone && (
                <p className="font-sans text-[#544F48] tabular-nums">
                  WhatsApp: {order.whatsappNumber}
                </p>
              )}
              <p className="text-[#544F48]">
                {order.address}, {order.city}
              </p>
            </div>

            <div className="p-4 bg-[#FAF8F4] border border-[#EFEAE0] space-y-1">
              <p className="font-semibold text-[#967447] mb-1">পেমেন্ট ও যোগাযোগ</p>
              <p className="text-[#171614] font-semibold">
                {PAYMENT_LABEL_BN[order.paymentMethod]}
              </p>
              {order.trxId && (
                <p className="font-sans text-[#544F48]">TrxID: {order.trxId}</p>
              )}
              <p className="font-sans text-[#686259] pt-1">
                WhatsApp: {WHATSAPP_DISPLAY}
              </p>
              <p className="font-sans text-[#686259] break-all">{STORE_EMAIL}</p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="overflow-x-auto border border-[#E5DFD5]">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead className="bg-[#FAF8F4] text-[#544F48] text-[11px]">
                <tr className="border-b border-[#E5DFD5]">
                  <th className="py-2.5 px-3 text-left font-semibold">পণ্য</th>
                  <th className="py-2.5 px-3 text-center font-semibold">পরিমাণ</th>
                  <th className="py-2.5 px-3 text-right font-semibold">একক মূল্য</th>
                  <th className="py-2.5 px-3 text-right font-semibold">মোট</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE0]">
                {order.items.map((item) => (
                  <tr key={item.key}>
                    <td className="py-3 px-3">
                      <p className="font-serif text-base font-medium text-[#171614]">
                        {item.name}
                      </p>
                      <p className="font-sans text-[11px] text-[#686259]">
                        {item.variantLabel}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-center font-sans tabular-nums">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-3 text-right font-sans tabular-nums">
                      {formatBDT(item.unitPrice)}
                    </td>
                    <td className="py-3 px-3 text-right font-sans font-semibold text-[#171614] tabular-nums">
                      {formatBDT(item.unitPrice * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="p-3.5 bg-[#FAF8F4] border border-[#DED7CB] inline-flex items-start gap-2.5 max-w-xs">
              <ShieldCheck className="w-5 h-5 text-[#967447] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-[11px] leading-relaxed text-[#4F4A43]">
                <p className="font-semibold text-[#171614]">{UNIVERSAL_WARRANTY_LABEL}</p>
                <p>এই ইনভয়েসের প্রতিটি পণ্যে FurniSpot-এর ২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি প্রযোজ্য।</p>
              </div>
            </div>

            <div className="w-full sm:w-64 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-[#544F48]">
                <span>উপ-মোট (Subtotal)</span>
                <span className="font-sans tabular-nums">{formatBDT(order.subtotal)}</span>
              </div>
              {order.discountAmount && order.discountAmount > 0 ? (
                <div className="flex justify-between text-[#1B4D34]">
                  <span>
                    কুপন ছাড় {order.couponCode ? `(${order.couponCode})` : ''}
                  </span>
                  <span className="font-sans tabular-nums font-medium">
                    -{formatBDT(order.discountAmount)}
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between text-[#544F48]">
                <span>ডেলিভারি চার্জ</span>
                <span className="font-sans tabular-nums">
                  {order.deliveryFee === 0 ? 'ফ্রি' : formatBDT(order.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t-2 border-[#171614] text-base font-bold text-[#171614]">
                <span>সর্বমোট (Grand Total)</span>
                <span className="font-sans tabular-nums">{formatBDT(order.total)}</span>
              </div>
            </div>
          </div>

          {order.adminNote && (
            <div className="p-3.5 bg-[#FAF8F4] border-l-2 border-[#967447] text-xs text-[#4F4A43]">
              <p className="font-semibold text-[#171614] mb-0.5">FurniSpot আপডেট নোট:</p>
              <p>{order.adminNote}</p>
            </div>
          )}

          {/* Footer Note */}
          <div className="pt-4 border-t border-[#E5DFD5] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#686259]">
            <p>FurniSpot-এর সাথে কেনাকাটা করার জন্য আন্তরিক ধন্যবাদ!</p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="no-print inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4D34] hover:underline"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>সহায়তার জন্য WhatsApp করুন</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
