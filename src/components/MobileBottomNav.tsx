import { Home, Search, ShoppingBag, User } from 'lucide-react';

interface MobileBottomNavProps {
  bagCount: number;
  activeTab: 'home' | 'cart' | 'account' | 'search';
  onHome: () => void;
  onCart: () => void;
  onAccount: () => void;
  onSearch: () => void;
}

export function MobileBottomNav({
  bagCount,
  activeTab,
  onHome,
  onCart,
  onAccount,
  onSearch,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="মোবাইল দ্রুত নেভিগেশন"
      className="font-bn md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5DFD5] h-15 px-2 grid grid-cols-4 items-center"
    >
      <button
        type="button"
        onClick={onHome}
        className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
          activeTab === 'home' ? 'text-[#171614]' : 'text-[#686259]'
        }`}
      >
        <Home className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
        <span className={`text-[11px] leading-tight ${activeTab === 'home' ? 'font-semibold' : 'font-normal'}`}>
          হোম
        </span>
      </button>

      <button
        type="button"
        onClick={onCart}
        className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
          activeTab === 'cart' ? 'text-[#171614]' : 'text-[#686259]'
        }`}
      >
        <span className="relative inline-flex">
          <ShoppingBag className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
          {bagCount > 0 && (
            <span className="font-sans absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#171614] text-[#FAF8F4] text-[9px] font-semibold leading-none flex items-center justify-center tabular-nums">
              {bagCount}
            </span>
          )}
        </span>
        <span className={`text-[11px] leading-tight ${activeTab === 'cart' ? 'font-semibold' : 'font-normal'}`}>
          ব্যাগ
        </span>
      </button>

      <button
        type="button"
        onClick={onAccount}
        className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
          activeTab === 'account' ? 'text-[#171614]' : 'text-[#686259]'
        }`}
      >
        <User className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
        <span className={`text-[11px] leading-tight ${activeTab === 'account' ? 'font-semibold' : 'font-normal'}`}>
          অ্যাকাউন্ট
        </span>
      </button>

      <button
        type="button"
        onClick={onSearch}
        className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
          activeTab === 'search' ? 'text-[#171614]' : 'text-[#686259]'
        }`}
      >
        <Search className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
        <span className={`text-[11px] leading-tight ${activeTab === 'search' ? 'font-semibold' : 'font-normal'}`}>
          খুঁজুন
        </span>
      </button>
    </nav>
  );
}
