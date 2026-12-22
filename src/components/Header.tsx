import { useMemo, useRef, useState } from 'react';
import {
  Bell,
  FileText,
  Heart,
  LogOut,
  Menu,
  Scale,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  BRAND_LOGO,
  ORDER_STATUS_BN,
  SHOWCASE_CATEGORIES,
  SHOWROOM_ADDRESS,
  WHATSAPP_DISPLAY,
  formatBDT,
} from '../data/catalog';
import type { OrderConfirmation, Product, ProductCategory } from '../types/store';

interface HeaderProps {
  user: FirebaseUser | null;
  isAdmin: boolean;
  products: Product[];
  orders: OrderConfirmation[];
  unreadOrderCount: number;
  compareCount: number;
  bagCount: number;
  savedCount: number;
  searchOpen: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onToggleSearch: () => void;
  onSelectProduct: (product: Product) => void;
  onOpenCompare: () => void;
  onOpenBag: () => void;
  onOpenSaved: () => void;
  onOpenAssurance: () => void;
  onOpenWarrantyPolicy: () => void;
  onOpenAbout: () => void;
  onOpenFaq: () => void;
  onOpenAccount: () => void;
  onOpenInvoice: (order: OrderConfirmation) => void;
  onMarkNotificationsRead: () => void;
  onOpenAdmin: () => void;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  onSelectCategory: (category: ProductCategory | 'All') => void;
}

const NAV_LINKS = [
  { label: 'কালেকশন', href: '#collections' },
  { label: 'সেরা বিক্রিত', href: '#best-sellers' },
  { label: 'ব্লগ ও গাইড', href: '#inspiration' },
  { label: 'যোগাযোগ', href: '#contact' },
];

export function Header({
  user,
  isAdmin,
  products,
  orders,
  unreadOrderCount,
  compareCount,
  bagCount,
  savedCount,
  searchOpen,
  searchQuery,
  onSearchChange,
  onToggleSearch,
  onSelectProduct,
  onOpenCompare,
  onOpenBag,
  onOpenSaved,
  onOpenAssurance,
  onOpenWarrantyPolicy,
  onOpenAbout,
  onOpenFaq,
  onOpenAccount,
  onOpenInvoice,
  onMarkNotificationsRead,
  onOpenAdmin,
  onGoogleSignIn,
  onSignOut,
  onSelectCategory,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.materialSummary.toLowerCase().includes(q) ||
          p.dimensionsLabel.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [products, searchQuery]);

  const handleCategoryClick = (category: ProductCategory | 'All') => {
    setMenuOpen(false);
    onSelectCategory(category);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5DFD5]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 h-16 sm:h-[76px] flex items-center justify-between gap-3 lg:gap-6">
        {/* Zone 1: FurniSpot Logo + Wordmark (kept in English) */}
        <a
          href="#hero"
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#967447]"
        >
          <img
            src={BRAND_LOGO}
            alt="FurniSpot"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover shrink-0 bg-[#171614] border border-[#967447]/60"
          />
          <span className="font-serif text-[23px] sm:text-[26px] font-semibold tracking-[-0.01em] text-[#171614] whitespace-nowrap shrink-0">
            Furni<span className="text-[#967447]">Spot</span>
          </span>
        </a>

        {/* Zone 2: Minimalist Bengali navigation */}
        <nav
          aria-label="প্রধান নেভিগেশন"
          className="font-bn hidden lg:flex items-center gap-6 text-[14px] font-medium text-[#544F48]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-[#171614] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-[#171614] after:scale-x-0 after:origin-left hover:after:scale-x-100 after:transition-transform after:duration-200"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenFaq}
            className="relative py-1 hover:text-[#171614] transition-colors whitespace-nowrap shrink-0"
          >
            FAQ
          </button>
          <button
            type="button"
            onClick={onOpenAbout}
            className="relative py-1 hover:text-[#171614] transition-colors whitespace-nowrap shrink-0"
          >
            আমাদের সম্পর্কে
          </button>
        </nav>

        {/* Zone 3: Clean Utility Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSearch}
            aria-label="পণ্য খুঁজুন"
            aria-expanded={searchOpen}
            className="w-9 h-9 inline-flex items-center justify-center text-[#171614] hover:text-[#967447] transition-colors shrink-0"
          >
            {searchOpen ? (
              <X className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
            ) : (
              <Search className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
            )}
          </button>

          {compareCount > 0 && (
            <button
              type="button"
              onClick={onOpenCompare}
              aria-label={`পণ্য তুলনা (${compareCount})`}
              className="relative w-9 h-9 inline-flex items-center justify-center text-[#171614] hover:text-[#967447] transition-colors shrink-0"
            >
              <Scale className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
              <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#967447] text-white text-[9px] font-semibold leading-none flex items-center justify-center tabular-nums">
                {compareCount}
              </span>
            </button>
          )}

          {/* Customer Order Status Notification Bell */}
          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label={`অর্ডার আপডেট নোটিফিকেশন (${unreadOrderCount})`}
                aria-expanded={notifOpen}
                className="relative w-9 h-9 inline-flex items-center justify-center text-[#171614] hover:text-[#967447] transition-colors shrink-0"
              >
                <Bell className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
                {unreadOrderCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#8B2626] text-white text-[9px] font-semibold leading-none flex items-center justify-center tabular-nums">
                    {unreadOrderCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  role="region"
                  aria-label="অর্ডার স্ট্যাটাস নোটিফিকেশন"
                  className="font-bn fixed sm:absolute right-3 sm:right-0 top-[68px] sm:top-full sm:mt-2 w-[calc(100vw-24px)] sm:w-80 bg-white border border-[#E5DFD5] shadow-[0_18px_48px_rgba(23,22,20,0.16)] z-50 animate-modal-in"
                >
                  <div className="px-4 py-3 bg-[#FAF8F4] border-b border-[#E5DFD5] flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#171614]">
                      অর্ডার স্ট্যাটাস আপডেট
                    </p>
                    <div className="flex items-center gap-2">
                      {unreadOrderCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkNotificationsRead}
                          className="text-[11px] font-medium text-[#967447] hover:underline"
                        >
                          সব পড়া হয়েছে
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        aria-label="বন্ধ করুন"
                        className="p-0.5 text-[#686259] hover:text-[#171614]"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-[#EFEAE0]">
                    {orders.length === 0 ? (
                      <div className="p-5 text-center text-xs text-[#686259]">
                        আপনার কোনো অর্ডার আপডেট এখনো নেই।
                      </div>
                    ) : (
                      orders.slice(0, 6).map((ord) => {
                        const meta = ORDER_STATUS_BN[ord.status] ?? ORDER_STATUS_BN.Pending;
                        return (
                          <div key={ord.orderNumber} className="p-3.5 space-y-1.5 hover:bg-[#FAF8F4]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-sans text-xs font-bold text-[#171614]">
                                Order #{ord.orderNumber}
                              </span>
                              <span className={`px-1.5 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}>
                                {ord.status}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#544F48] leading-relaxed">
                              {meta.messageBn}
                            </p>
                            {ord.adminNote && (
                              <p className="text-[11px] text-[#745834] bg-[#FAF8F4] px-2 py-1 border-l-2 border-[#967447]">
                                {ord.adminNote}
                              </p>
                            )}
                            <div className="flex items-center justify-between pt-1">
                              <span className="font-sans text-[10px] text-[#8A8277]">
                                {ord.placedAt} · {formatBDT(ord.total)}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setNotifOpen(false);
                                  onMarkNotificationsRead();
                                  onOpenInvoice(ord);
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#967447] hover:underline"
                              >
                                <FileText className="w-3 h-3" aria-hidden="true" />
                                <span>ইনভয়েস</span>
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onOpenSaved}
            aria-label={`পছন্দের তালিকা (${savedCount})`}
            className="relative w-9 h-9 inline-flex items-center justify-center text-[#171614] hover:text-[#967447] transition-colors shrink-0"
          >
            <Heart className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
            {savedCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#171614] text-[#FAF8F4] text-[9px] font-semibold leading-none flex items-center justify-center tabular-nums">
                {savedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`শপিং ব্যাগ (${bagCount} টি পণ্য)`}
            className="inline-flex items-center gap-1.5 h-9 px-2 sm:px-3 text-[#171614] hover:bg-[#FAF8F4] border border-transparent hover:border-[#E5DFD5] transition-colors shrink-0"
          >
            <ShoppingBag className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
            <span className="text-xs font-semibold whitespace-nowrap tabular-nums">
              {bagCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            aria-label={user ? `অ্যাকাউন্ট: ${user.displayName || user.email}` : 'Google দিয়ে লগইন করুন'}
            className="hidden sm:inline-flex w-9 h-9 rounded-full overflow-hidden items-center justify-center border border-[#E5DFD5] hover:border-[#171614] transition-colors shrink-0"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-4 h-4 text-[#171614] stroke-[1.6]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="মেনু খুলুন"
            className="w-9 h-9 inline-flex items-center justify-center text-[#171614] hover:text-[#967447] transition-colors shrink-0"
          >
            <Menu className="w-5 h-5 stroke-[1.6]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Expandable Search Bar with Instant Product Suggestions & Quick Popular Tags */}
      {searchOpen && (
        <div className="border-t border-[#E5DFD5] bg-[#FAF8F4] px-4 sm:px-6 lg:px-10 py-3.5 animate-modal-in">
          <div className="max-w-[1360px] mx-auto space-y-2.5">
            <div className="flex items-center gap-3 relative">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#686259] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="ডাইনিং টেবিল, রিডিং টেবিল, টি টেবিল বা ফিনিশ খুঁজুন..."
                  aria-label="ফার্নিচার খুঁজুন"
                  className="font-bn w-full h-11 pl-10 pr-4 text-sm bg-white border border-[#DED7CB] focus-visible:outline-2 focus-visible:outline-[#171614]"
                />

                {/* Instant Suggestions Dropdown */}
                {searchFocused && searchQuery.trim().length > 0 && (
                  <div
                    role="listbox"
                    aria-label="তাৎক্ষণিক অনুসন্ধান ফলাফল"
                    className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#E5DFD5] shadow-[0_14px_38px_rgba(23,22,20,0.12)] z-50 overflow-hidden"
                  >
                    {suggestions.length === 0 ? (
                      <div className="font-bn px-4 py-4 text-xs text-[#686259]">
                        “{searchQuery.trim()}” অনুযায়ী কোনো পণ্য পাওয়া যায়নি।
                      </div>
                    ) : (
                      <ul className="divide-y divide-[#EFEAE0]">
                        {suggestions.map((product) => (
                          <li key={product.id}>
                            <button
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                onSelectProduct(product);
                                setSearchFocused(false);
                              }}
                              className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF8F4] transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="w-11 h-11 object-cover bg-[#F2EDE4] border border-[#E5DFD5] shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="font-serif text-base font-medium text-[#171614] truncate">
                                    {product.name}
                                  </p>
                                  <p className="text-[11px] text-[#686259] truncate">
                                    {product.category} · {product.dimensionsLabel}
                                  </p>
                                </div>
                              </div>
                              <span className="text-xs font-semibold text-[#171614] tabular-nums shrink-0">
                                {formatBDT(product.price)}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearchFocused(false);
                  document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="font-bn h-11 px-5 sm:px-6 text-xs sm:text-sm font-semibold bg-[#171614] text-[#FAF8F4] hover:bg-[#967447] transition-colors whitespace-nowrap shrink-0"
              >
                ফলাফল দেখুন
              </button>
            </div>

            {/* Quick Search Suggestions */}
            <div className="font-bn flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-[#686259]">দ্রুত খুঁজুন:</span>
              {['Dining Table', 'Reading Table', 'Tea Table', 'Marble', '6 Chair'].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    onSearchChange(term);
                    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="font-sans px-2.5 py-0.5 bg-white border border-[#DED7CB] hover:border-[#171614] text-[#544F48] transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Minimalist Slide-over Navigation Drawer */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="নেভিগেশন মেনু"
          className="fixed inset-0 z-50 flex justify-end bg-[#171614]/45 backdrop-blur-[2px]"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-[#FAF8F4] h-full flex flex-col border-l border-[#E5DFD5] animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-[#E5DFD5] flex items-center justify-between">
              <span className="font-serif text-2xl font-semibold text-[#171614]">
                Furni<span className="text-[#967447]">Spot</span>
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="মেনু বন্ধ করুন"
                className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#EFEAE0] transition-colors"
              >
                <X className="w-5 h-5 stroke-[1.6]" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8 font-bn">
              {/* Account Card */}
              <div className="p-4 bg-white border border-[#E5DFD5] space-y-3">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt={user.displayName || 'User'}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#171614] text-[#FAF8F4] flex items-center justify-center text-xs font-semibold shrink-0">
                          {(user.displayName || user.email || 'U')[0].toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#171614] truncate">
                          {user.displayName || 'গ্রাহক'}
                        </p>
                        <p className="font-sans text-xs text-[#686259] truncate">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenAccount();
                        }}
                        className="flex-1 h-9 text-xs font-medium bg-[#FAF8F4] border border-[#DED7CB] hover:border-[#171614] transition-colors"
                      >
                        আমার অর্ডারসমূহ
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onSignOut();
                        }}
                        className="h-9 px-3 text-xs font-medium text-[#8B2626] bg-white border border-[#EBD1D1] hover:bg-[#FDF5F5] inline-flex items-center gap-1"
                      >
                        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>লগআউট</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onGoogleSignIn();
                    }}
                    className="w-full h-10 bg-[#171614] text-[#FAF8F4] text-xs font-medium hover:bg-[#967447] inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <User className="w-4 h-4" aria-hidden="true" />
                    <span>Google দিয়ে লগইন করুন</span>
                  </button>
                )}
              </div>

              <div>
                <p className="text-[11px] font-semibold tracking-[0.06em] text-[#967447] mb-3">
                  এক্সপ্লোর করুন
                </p>
                <div className="flex flex-col divide-y divide-[#E5DFD5] text-base font-bn-serif font-medium text-[#171614]">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="py-3 hover:text-[#967447] transition-colors"
                    >
                      {link.label}
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenAbout();
                    }}
                    className="py-3 text-left hover:text-[#967447] transition-colors"
                  >
                    আমাদের সম্পর্কে (About)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenFaq();
                    }}
                    className="py-3 text-left hover:text-[#967447] transition-colors"
                  >
                    সাধারণ প্রশ্নোত্তর (FAQ)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenCompare();
                    }}
                    className="py-3 text-left hover:text-[#967447] transition-colors"
                  >
                    পণ্য তুলনা ({compareCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenWarrantyPolicy();
                    }}
                    className="py-3 text-left hover:text-[#967447] transition-colors"
                  >
                    ওয়ারেন্টি নীতিমালা
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenAssurance();
                    }}
                    className="py-3 text-left hover:text-[#967447] transition-colors"
                  >
                    ওয়ারেন্টি ও ডেলিভারি
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenAdmin();
                      }}
                      className="py-3 text-left text-[#967447] font-semibold hover:text-[#171614] transition-colors"
                    >
                      অ্যাডমিন প্যানেল
                    </button>
                  )}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold tracking-[0.06em] text-[#967447] mb-3">
                  ক্যাটাগরি
                </p>
                <div className="flex flex-col divide-y divide-[#E5DFD5] text-sm text-[#544F48]">
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('All')}
                    className="py-2.5 text-left hover:text-[#171614] transition-colors"
                  >
                    সব ফার্নিচার
                  </button>
                  {SHOWCASE_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryClick(cat.id)}
                      className="py-2.5 text-left hover:text-[#171614] transition-colors"
                    >
                      <span className="font-sans">{cat.label}</span>
                      <span className="text-xs text-[#8A8277] ml-2">({cat.subtitleBn})</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-5 border-t border-[#E5DFD5] bg-white text-xs text-[#686259] space-y-1 font-bn">
              <p className="font-semibold text-[#171614]">উত্তরা শোরুম</p>
              <p className="font-sans">{SHOWROOM_ADDRESS}</p>
              <p className="pt-0.5 text-[#171614]">
                WhatsApp: <span className="font-sans tabular-nums">{WHATSAPP_DISPLAY}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
