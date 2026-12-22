import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 520);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="উপরে ফিরে যান"
      className="fixed bottom-36 md:bottom-22 right-4 md:right-7 z-30 w-10 h-10 rounded-full bg-white/95 text-[#171614] border border-[#DED7CB] shadow-[0_6px_18px_rgba(23,22,20,0.12)] hover:bg-[#171614] hover:text-[#FAF8F4] hover:border-[#171614] inline-flex items-center justify-center transition-all duration-200"
    >
      <ArrowUp className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
    </button>
  );
}
