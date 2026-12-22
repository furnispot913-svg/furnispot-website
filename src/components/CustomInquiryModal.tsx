import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface CustomInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CustomInquiryModal({ isOpen, onClose }: CustomInquiryModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pieceType, setPieceType] = useState('Dining Table');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    setName('');
    setPhone('');
    setNotes('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bespoke-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A18]/50 backdrop-blur-[2px] p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-[#E2E1DC] rounded-sm p-6 md:p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close custom inquiry form"
          className="absolute top-4 right-4 w-10 h-10 inline-flex items-center justify-center text-[#1A1A18] hover:bg-[#F0F0EC] rounded-sm transition-colors"
        >
          <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
        </button>

        {submitted ? (
          <div className="py-6 space-y-4">
            <CheckCircle2 className="w-7 h-7 text-[#1F3A32]" aria-hidden="true" />
            <h2 id="bespoke-title" className="font-display text-2xl font-medium text-[#1A1A18]">
              Commission Request Received
            </h2>
            <p className="text-sm text-[#62615B] leading-relaxed">
              Thank you, {name}. Our Gazipur workshop team will contact you at {phone} with timber samples, drawings, and an estimated lead time for your {pieceType.toLowerCase()}.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-2 h-11 px-6 bg-[#1F3A32] text-white text-sm font-medium rounded-sm hover:bg-[#162B25] transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <p className="text-xs text-[#62615B]">Bespoke Studio</p>
              <h2 id="bespoke-title" className="font-display text-2xl font-medium text-[#1A1A18] mt-1">
                Made to Your Dimensions
              </h2>
              <p className="text-sm text-[#62615B] mt-1.5 leading-relaxed">
                Share your room dimensions and preferred solid wood finish. Typical custom build time is 3–4 weeks.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label htmlFor="inq-name" className="block text-xs font-medium text-[#1A1A18] mb-1.5">
                  Your Name
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nadia Chowdhury"
                  className="w-full h-11 px-3 text-sm bg-white border border-[#E2E1DC] rounded-sm focus-visible:outline-2 focus-visible:outline-[#1F3A32]"
                />
              </div>
              <div>
                <label htmlFor="inq-phone" className="block text-xs font-medium text-[#1A1A18] mb-1.5">
                  Phone Number
                </label>
                <input
                  id="inq-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 17XX-XXXXXX"
                  className="w-full h-11 px-3 text-sm bg-white border border-[#E2E1DC] rounded-sm focus-visible:outline-2 focus-visible:outline-[#1F3A32]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="inq-piece" className="block text-xs font-medium text-[#1A1A18] mb-1.5">
                Piece Type
              </label>
              <select
                id="inq-piece"
                value={pieceType}
                onChange={(e) => setPieceType(e.target.value)}
                className="w-full h-11 px-3 text-sm bg-white border border-[#E2E1DC] rounded-sm focus-visible:outline-2 focus-visible:outline-[#1F3A32]"
              >
                <option>Dining Table</option>
                <option>Modular Sofa</option>
                <option>Sideboard or Storage</option>
                <option>Bedroom Frame</option>
                <option>Full Room Package</option>
              </select>
            </div>

            <div>
              <label htmlFor="inq-notes" className="block text-xs font-medium text-[#1A1A18] mb-1.5">
                Dimensions & Wood Preference
              </label>
              <textarea
                id="inq-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. 240 × 100 cm dining table in natural Burmese teak"
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2E1DC] rounded-sm focus-visible:outline-2 focus-visible:outline-[#1F3A32] resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 bg-[#1F3A32] text-white text-sm font-medium rounded-sm hover:bg-[#162B25] transition-colors"
            >
              Request Custom Quote
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
