import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Building2,
  Clock,
  CreditCard,
  Headphones,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BKASH_NUMBER,
  BRAND_LOGO,
  DELIVERY_GALLERY,
  EXCLUSIVE_OFFER_IMAGE,
  INITIAL_PRODUCTS,
  NAGAD_NUMBER,
  OLD_SAMPLE_PRODUCT_IDS,
  SHOWROOM_ADDRESS,
  STORE_EMAIL,
  SUBCATEGORY_OPTIONS,
  UNIVERSAL_WARRANTY_LABEL,
  WHATSAPP_DISPLAY,
  WHATSAPP_INTL,
  WHATSAPP_NUMBER,
  formatBDT,
  getProductSubcategory,
  getRealStockStatus,
  type GalleryItem,
  type SubcategoryFilter,
} from './data/catalog';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  isAuthorizedAdmin,
  signInWithGoogle,
  signOutUser,
} from './lib/firebase';
import type {
  CartItem,
  Coupon,
  CustomerProfile,
  CustomerReview,
  FilterCategory,
  InspirationArticle,
  OrderConfirmation,
  OrderStatus,
  PolicyKey,
  Product,
  ProductCategory,
  ProductVariant,
  SortOption,
} from './types/store';
import { Header } from './components/Header';
import { LuxuryHero } from './components/LuxuryHero';
import { CategoryGrid } from './components/CategoryGrid';
import { ProductCard } from './components/ProductCard';
import { DeliveryGalleryModal } from './components/DeliveryGalleryModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ResilientImage } from './components/ResilientImage';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { FaqSection } from './components/FaqSection';
import { PolicyModal } from './components/PolicyModal';
import { BackToTopButton } from './components/BackToTopButton';
import { CompareBar, CompareModal } from './components/CompareModal';
import { InvoiceModal } from './components/InvoiceModal';
import { AboutBrandModal } from './components/AboutBrandModal';
import { FaqModal } from './components/FaqModal';
import { ArticleModal, InspirationSection } from './components/InspirationSection';
import {
  AccountOrdersModal,
  AssuranceModal,
  ChatSupportModal,
} from './components/SupportModals';

const BAG_STORAGE_KEY = 'furnispot_bag_v2';
const SAVED_STORAGE_KEY = 'furnispot_saved_v2';
const COMPARE_STORAGE_KEY = 'furnispot_compare_v1';
const RECENTLY_VIEWED_STORAGE_KEY = 'furnispot_recently_viewed_v1';
const SEEN_ORDER_STATUS_KEY = 'furnispot_seen_order_status_v1';

const FILTER_TABS: { id: FilterCategory; label: string }[] = [
  { id: 'All', label: 'সব পণ্য' },
  { id: 'Dining Set', label: 'Dining Set' },
  { id: 'Bookshelf', label: 'Bookshelf' },
  { id: 'Chair', label: 'Chair' },
  { id: 'Almira', label: 'Almira' },
  { id: 'Saved', label: 'পছন্দের' },
];

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function ProductSkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div
      aria-label="পণ্য লোড হচ্ছে"
      className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="space-y-3">
          <div className="aspect-square skeleton-shimmer border border-[#E5DFD5]" />
          <div className="h-3 w-2/3 skeleton-shimmer" />
          <div className="h-5 w-4/5 skeleton-shimmer" />
          <div className="h-4 w-1/3 skeleton-shimmer" />
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [hasFirestoreProducts, setHasFirestoreProducts] = useState(false);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [orders, setOrders] = useState<OrderConfirmation[]>([]);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  const [bannerVisible, setBannerVisible] = useState(true);
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('All');
  const [activeSubcategory, setActiveSubcategory] = useState<SubcategoryFilter>('All');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedColor, setSelectedColor] = useState<string>('All');
  const [inStockOnly, setInStockOnly] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [galleryItem, setGalleryItem] = useState<GalleryItem | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagInitialStep, setBagInitialStep] = useState<'bag' | 'checkout'>('bag');
  const [compareOpen, setCompareOpen] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<OrderConfirmation | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [activeArticle, setActiveArticle] = useState<InspirationArticle | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [assuranceOpen, setAssuranceOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<PolicyKey | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [copyrightTaps, setCopyrightTaps] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Real Firestore buyer review form state (moderated by admin before appearing publicly)
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewProductId, setReviewProductId] = useState('');
  const [reviewOrderRef, setReviewOrderRef] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() =>
    loadFromStorage<CartItem[]>(BAG_STORAGE_KEY, [])
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadFromStorage<string[]>(SAVED_STORAGE_KEY, [])
  );
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    loadFromStorage<string[]>(COMPARE_STORAGE_KEY, [])
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    loadFromStorage<string[]>(RECENTLY_VIEWED_STORAGE_KEY, [])
  );
  const [seenOrderSnapshots, setSeenOrderSnapshots] = useState<Record<string, string>>(() =>
    loadFromStorage<Record<string, string>>(SEEN_ORDER_STATUS_KEY, {})
  );

  const isAdmin = useMemo(() => isAuthorizedAdmin(user), [user]);
  const products = hasFirestoreProducts ? firestoreProducts : INITIAL_PRODUCTS;
  const hasOldSampleProducts = useMemo(
    () => firestoreProducts.some((p) => OLD_SAMPLE_PRODUCT_IDS.includes(p.id)),
    [firestoreProducts]
  );

  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.approved),
    [reviews]
  );

  // Extract unique color/finish options from live catalog for the filter panel
  const availableColors = useMemo(() => {
    const colorMap = new Map<string, string>();
    products.forEach((p) => {
      p.variants.forEach((v) => {
        const keyword = v.label.split('/')[0].trim();
        if (keyword && !colorMap.has(keyword)) {
          colorMap.set(keyword, v.swatchHex);
        }
      });
    });
    return Array.from(colorMap.entries()).map(([label, hex]) => ({ label, hex }));
  }, [products]);

  const bestSellers = useMemo(() => {
    const flagged = products.filter((p) => p.isBestSeller);
    return (flagged.length >= 4 ? flagged : products).slice(0, 4);
  }, [products]);

  const newArrivals = useMemo(() => {
    const flagged = products.filter((p) => p.isNewArrival);
    return (flagged.length >= 4 ? flagged : [...products].reverse()).slice(0, 4);
  }, [products]);

  const maxSavings = useMemo(() => {
    return products.reduce((max, p) => {
      if (p.originalPrice && p.originalPrice > p.price) {
        return Math.max(max, p.originalPrice - p.price);
      }
      return max;
    }, 0);
  }, [products]);

  // Dynamic Schema.org ItemList JSON-LD for live products (SEO)
  useEffect(() => {
    if (products.length === 0) return;
    const scriptId = 'furnispot-products-ld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = scriptId;
      document.head.appendChild(script);
    }
    const ld = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'FurniSpot Furniture Catalog',
      itemListElement: products.slice(0, 20).map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Product',
          name: p.name,
          category: p.category,
          description: p.description,
          image: p.image,
          brand: { '@type': 'Brand', name: 'FurniSpot' },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'BDT',
            price: p.price,
            availability: p.inStock
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          },
        },
      })),
    };
    script.textContent = JSON.stringify(ld);
  }, [products]);

  // Auth listener + safe user profile upsert
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser && currentUser.emailVerified) {
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              displayName: (currentUser.displayName || 'Customer').slice(0, 100),
              photoURL: (currentUser.photoURL || '').slice(0, 500),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            await updateDoc(userRef, {
              displayName: (currentUser.displayName || 'Customer').slice(0, 100),
              photoURL: (currentUser.photoURL || '').slice(0, 500),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          console.error('Profile sync skipped:', err);
        }
      }
    });
    return unsub;
  }, []);

  // Public products live listener (bounded limit(50))
  useEffect(() => {
    const productsQuery = query(collection(db, 'products'), limit(50));
    const unsub = onSnapshot(
      productsQuery,
      (snapshot) => {
        if (snapshot.empty) {
          setHasFirestoreProducts(false);
          setFirestoreProducts([]);
          setProductsLoaded(true);
          return;
        }
        const loaded: Product[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const id = docSnap.id;
          const localMatch = INITIAL_PRODUCTS.find((ip) => ip.id === id);
          return {
            id,
            name: String(data.name || ''),
            category: (data.category as ProductCategory) || 'Dining Set',
            materialSummary: String(data.materialSummary || ''),
            dimensionsLabel: String(data.dimensionsLabel || ''),
            warrantyLabel: UNIVERSAL_WARRANTY_LABEL,
            deliveryInfo: String(data.deliveryInfo || 'Home Delivery Across Bangladesh'),
            price: Number(data.price || 0),
            originalPrice: typeof data.originalPrice === 'number' ? data.originalPrice : undefined,
            stockCount: typeof data.stockCount === 'number' ? data.stockCount : undefined,
            image: String(data.image || '/assets/furnispot/products/dining_set_bar_white.jpg'),
            galleryImages: localMatch?.galleryImages,
            inStock: data.inStock !== false,
            onSale: Boolean(data.onSale),
            isBestSeller: localMatch?.isBestSeller,
            isNewArrival: localMatch?.isNewArrival,
            description: String(data.description || ''),
            careNote: String(data.careNote || ''),
            origin: String(data.origin || 'Uttara Workshop, Dhaka'),
            variants:
              Array.isArray(data.variants) && data.variants.length > 0
                ? (data.variants as ProductVariant[]).map((v) => ({
                    ...v,
                    imageUrl:
                      v.imageUrl ||
                      localMatch?.variants.find((lv) => lv.id === v.id)?.imageUrl,
                  }))
                : [
                    {
                      id: 'default-finish',
                      label: 'Standard Finish',
                      swatchHex: '#8E603A',
                      priceDelta: 0,
                    },
                  ],
          };
        });
        setFirestoreProducts(loaded);
        setHasFirestoreProducts(true);
        setProductsLoaded(true);
      },
      (error) => {
        console.error('Products listener error:', error);
        setProductsLoaded(true);
      }
    );
    return unsub;
  }, []);

  // Customer reviews listener: public sees ONLY approved reviews; admin sees all for moderation
  useEffect(() => {
    const reviewsQuery = isAdmin
      ? query(collection(db, 'reviews'), limit(50))
      : query(collection(db, 'reviews'), where('approved', '==', true), limit(30));

    const unsub = onSnapshot(
      reviewsQuery,
      (snapshot) => {
        const list: CustomerReview[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          const createdTs = d.createdAt as { toMillis?: () => number } | undefined;
          return {
            id: docSnap.id,
            userId: String(d.userId || ''),
            authorName: String(d.authorName || 'Customer'),
            rating: Number(d.rating || 5),
            comment: String(d.comment || ''),
            productId: typeof d.productId === 'string' ? d.productId : undefined,
            productName: typeof d.productName === 'string' ? d.productName : undefined,
            orderRef: typeof d.orderRef === 'string' ? d.orderRef : undefined,
            approved: Boolean(d.approved),
            createdAtMs: typeof createdTs?.toMillis === 'function' ? createdTs.toMillis() : 0,
          };
        });
        list.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setReviews(list);
      },
      (error) => {
        console.error('Reviews listener skipped:', error);
      }
    );
    return unsub;
  }, [isAdmin]);

  // Authenticated orders listener
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) {
      setOrders([]);
      return;
    }

    const ordersQuery = isAdmin
      ? query(collection(db, 'orders'), limit(50))
      : query(collection(db, 'orders'), where('userId', '==', uid), limit(50));

    const unsub = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const list: OrderConfirmation[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          const createdTs = d.createdAt as { toMillis?: () => number } | undefined;
          const updatedTs = d.updatedAt as { toMillis?: () => number } | undefined;
          return {
            orderNumber: String(d.orderNumber || docSnap.id),
            userId: typeof d.userId === 'string' ? d.userId : undefined,
            customerName: String(d.customerName || ''),
            phone: String(d.phone || ''),
            whatsappNumber: typeof d.whatsappNumber === 'string' ? d.whatsappNumber : undefined,
            address: String(d.address || ''),
            district: typeof d.district === 'string' ? d.district : undefined,
            area: typeof d.area === 'string' ? d.area : undefined,
            city: String(d.city || ''),
            paymentMethod: (d.paymentMethod as OrderConfirmation['paymentMethod']) || 'cod',
            trxId: typeof d.trxId === 'string' ? d.trxId : undefined,
            couponCode: typeof d.couponCode === 'string' ? d.couponCode : undefined,
            discountAmount:
              typeof d.discountAmount === 'number' ? d.discountAmount : undefined,
            items: Array.isArray(d.items) ? (d.items as CartItem[]) : [],
            subtotal: Number(d.subtotal || 0),
            deliveryFee: Number(d.deliveryFee || 0),
            total: Number(d.total || 0),
            status: (d.status as OrderConfirmation['status']) || 'Pending',
            adminNote: typeof d.adminNote === 'string' ? d.adminNote : undefined,
            placedAt: String(d.placedAt || ''),
            createdAtMs: typeof createdTs?.toMillis === 'function' ? createdTs.toMillis() : 0,
            updatedAtMs: typeof updatedTs?.toMillis === 'function' ? updatedTs.toMillis() : 0,
          };
        });
        list.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );
    return unsub;
  }, [authReady, uid, isAdmin]);

  // Admin-only live listener for registered Google accounts
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setCustomers([]);
      return;
    }

    const usersQuery = query(collection(db, 'users'), limit(50));
    const unsub = onSnapshot(
      usersQuery,
      (snapshot) => {
        const list: CustomerProfile[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          const createdTs = d.createdAt as { toMillis?: () => number } | undefined;
          const updatedTs = d.updatedAt as { toMillis?: () => number } | undefined;
          return {
            uid: String(d.uid || docSnap.id),
            displayName: String(d.displayName || 'Google User'),
            photoURL: typeof d.photoURL === 'string' ? d.photoURL : undefined,
            createdAtMs: typeof createdTs?.toMillis === 'function' ? createdTs.toMillis() : undefined,
            updatedAtMs: typeof updatedTs?.toMillis === 'function' ? updatedTs.toMillis() : undefined,
          };
        });
        setCustomers(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'users');
      }
    );
    return unsub;
  }, [authReady, isAdmin]);

  // Admin-only live listener for real discount coupons
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setCoupons([]);
      return;
    }

    const couponsQuery = query(collection(db, 'coupons'), limit(50));
    const unsub = onSnapshot(
      couponsQuery,
      (snapshot) => {
        const list: Coupon[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          const createdTs = d.createdAt as { toMillis?: () => number } | undefined;
          return {
            code: String(d.code || docSnap.id),
            type: d.type === 'fixed' ? 'fixed' : 'percentage',
            value: Number(d.value || 0),
            minOrderAmount: Number(d.minOrderAmount || 0),
            maxDiscount: typeof d.maxDiscount === 'number' ? d.maxDiscount : undefined,
            description: typeof d.description === 'string' ? d.description : undefined,
            expiresAt: typeof d.expiresAt === 'string' ? d.expiresAt : undefined,
            active: d.active !== false,
            createdAtMs: typeof createdTs?.toMillis === 'function' ? createdTs.toMillis() : 0,
          };
        });
        list.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setCoupons(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'coupons');
      }
    );
    return unsub;
  }, [authReady, isAdmin]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(compareIds));
    } catch {
      // Ignore quota errors
    }
  }, [compareIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        RECENTLY_VIEWED_STORAGE_KEY,
        JSON.stringify(recentlyViewedIds)
      );
    } catch {
      // Ignore quota errors
    }
  }, [recentlyViewedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        SEEN_ORDER_STATUS_KEY,
        JSON.stringify(seenOrderSnapshots)
      );
    } catch {
      // Ignore quota errors
    }
  }, [seenOrderSnapshots]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const compareProducts = useMemo(
    () =>
      compareIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 3),
    [compareIds, products]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 8),
    [recentlyViewedIds, products]
  );

  const unreadOrderCount = useMemo(() => {
    if (!user || orders.length === 0) return 0;
    return orders.filter((o) => {
      const snapshot = `${o.status}|${o.adminNote || ''}`;
      const isActionable = o.status !== 'Pending' || Boolean(o.adminNote);
      return isActionable && seenOrderSnapshots[o.orderNumber] !== snapshot;
    }).length;
  }, [user, orders, seenOrderSnapshots]);

  const bagCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (activeSubcategory !== 'All') count += 1;
    if (minPrice.trim()) count += 1;
    if (maxPrice.trim()) count += 1;
    if (selectedColor !== 'All') count += 1;
    if (inStockOnly) count += 1;
    return count;
  }, [activeSubcategory, minPrice, maxPrice, selectedColor, inStockOnly]);

  const filteredProducts = useMemo(() => {
    const queryText = searchQuery.trim().toLowerCase();
    const minP = minPrice.trim() ? Number(minPrice) : null;
    const maxP = maxPrice.trim() ? Number(maxPrice) : null;

    const list = products.filter((product) => {
      if (activeCategory === 'Saved' && !savedIds.includes(product.id)) {
        return false;
      }
      if (
        activeCategory !== 'All' &&
        activeCategory !== 'Saved' &&
        product.category !== activeCategory
      ) {
        return false;
      }
      if (activeSubcategory !== 'All') {
        if (getProductSubcategory(product) !== activeSubcategory) return false;
      }
      if (inStockOnly && !product.inStock) return false;
      if (minP !== null && !Number.isNaN(minP) && product.price < minP) return false;
      if (maxP !== null && !Number.isNaN(maxP) && product.price > maxP) return false;
      if (selectedColor !== 'All') {
        const hasMatch = product.variants.some((v) =>
          v.label.toLowerCase().includes(selectedColor.toLowerCase())
        );
        if (!hasMatch) return false;
      }
      if (!queryText) return true;
      return (
        product.name.toLowerCase().includes(queryText) ||
        product.materialSummary.toLowerCase().includes(queryText) ||
        product.category.toLowerCase().includes(queryText) ||
        product.dimensionsLabel.toLowerCase().includes(queryText)
      );
    });

    if (sortOption === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortOption === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortOption === 'newest') {
      return [...list].sort((a, b) => {
        const aNew = a.isNewArrival ? 1 : 0;
        const bNew = b.isNewArrival ? 1 : 0;
        if (bNew !== aNew) return bNew - aNew;
        return 0;
      });
    }
    if (sortOption === 'popularity') {
      return [...list].sort((a, b) => {
        const aBest = a.isBestSeller ? 1 : 0;
        const bBest = b.isBestSeller ? 1 : 0;
        if (bBest !== aBest) return bBest - aBest;
        return 0;
      });
    }
    return list;
  }, [
    products,
    activeCategory,
    activeSubcategory,
    searchQuery,
    sortOption,
    savedIds,
    inStockOnly,
    minPrice,
    maxPrice,
    selectedColor,
  ]);

  const resetAllFilters = () => {
    setActiveCategory('All');
    setActiveSubcategory('All');
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
    setSelectedColor('All');
    setInStockOnly(false);
    setSortOption('featured');
  };

  const handleGoogleSignIn = async () => {
    try {
      const cred = await signInWithGoogle();
      if (isAuthorizedAdmin(cred.user)) {
        setToastMessage('স্বাগতম! FurniSpot অ্যাডমিন হিসেবে লগইন সম্পন্ন হয়েছে।');
      } else {
        setToastMessage(`স্বাগতম, ${cred.user.displayName || cred.user.email}`);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('popup-blocked')) {
        setToastMessage('ব্রাউজার পপআপ ব্লক করেছে। অনুগ্রহ করে পপআপ অনুমতি দিন।');
      } else if (msg.includes('popup-closed-by-user')) {
        setToastMessage('লগইন বাতিল করা হয়েছে।');
      } else {
        setToastMessage('Google লগইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।');
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      setAdminOpen(false);
      setToastMessage('সফলভাবে লগআউট হয়েছে।');
    } catch {
      setToastMessage('লগআউট করা যায়নি। আবার চেষ্টা করুন।');
    }
  };

  const jumpToCategory = (category: ProductCategory | 'All' | 'Saved') => {
    setActiveCategory(category);
    setActiveSubcategory('All');
    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setRecentlyViewedIds((prev) =>
      [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8)
    );
  };

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        setToastMessage('তুলনার তালিকা থেকে সরানো হয়েছে');
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        setToastMessage('একসাথে সর্বোচ্চ ৩টি পণ্য তুলনা করা যাবে');
        return prev;
      }
      setToastMessage('তুলনার তালিকায় যোগ করা হয়েছে');
      return [...prev, productId];
    });
  };

  const handleMarkNotificationsRead = () => {
    if (orders.length === 0) return;
    setSeenOrderSnapshots((prev) => {
      const next = { ...prev };
      orders.forEach((o) => {
        next[o.orderNumber] = `${o.status}|${o.adminNote || ''}`;
      });
      return next;
    });
  };

  const handleAddToBag = (product: Product, variant: ProductVariant, quantity = 1) => {
    const stock = getRealStockStatus(product);
    if (!stock.available) {
      setToastMessage('দুঃখিত, এই পণ্যটি বর্তমানে স্টক আউট রয়েছে।');
      return;
    }
    const key = `${product.id}__${variant.id}`;
    const unitPrice = product.price + variant.priceDelta;
    const itemImage = variant.imageUrl || product.image;
    const maxCap = stock.maxOrderQty;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        const nextQty = existing.quantity + quantity;
        const clampedQty = maxCap !== null ? Math.min(nextQty, maxCap) : nextQty;
        if (maxCap !== null && nextQty > maxCap) {
          setToastMessage(`বর্তমানে এই পণ্যের সর্বোচ্চ ${maxCap} টি স্টকে আছে।`);
        } else {
          setToastMessage(`${product.name} ব্যাগে যোগ করা হয়েছে`);
        }
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: clampedQty, image: itemImage } : item
        );
      }
      const initialQty = maxCap !== null ? Math.min(quantity, maxCap) : quantity;
      setToastMessage(`${product.name} ব্যাগে যোগ করা হয়েছে`);
      return [
        ...prev,
        {
          key,
          productId: product.id,
          variantId: variant.id,
          name: product.name,
          variantLabel: variant.label,
          unitPrice,
          image: itemImage,
          quantity: initialQty,
        },
      ];
    });
  };

  const handleBuyNow = (product: Product, variant: ProductVariant, quantity = 1) => {
    if (!product.inStock) return;
    handleAddToBag(product, variant, quantity);
    setBagInitialStep('checkout');
    setBagOpen(true);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleToggleSave = (productId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(productId);
      setToastMessage(
        exists ? 'পছন্দের তালিকা থেকে সরানো হয়েছে' : 'পছন্দের তালিকায় সংরক্ষণ করা হয়েছে'
      );
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleViewProductById = (productId: string) => {
    const found = products.find((p) => p.id === productId);
    if (found) {
      handleSelectProduct(found);
    } else {
      document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleValidateCoupon = async (
    code: string,
    subtotal: number
  ): Promise<{ coupon?: Coupon; error?: string }> => {
    const cleanCode = code.trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,32}$/.test(cleanCode)) {
      return { error: 'সঠিক কুপন কোড লিখুন (যেমন: ইংরেজি অক্ষর ও সংখ্যা)।' };
    }
    try {
      const snap = await getDoc(doc(db, 'coupons', cleanCode));
      if (!snap.exists()) {
        return { error: 'এই কুপন কোডটি পাওয়া যায়নি।' };
      }
      const d = snap.data();
      if (d.active !== true) {
        return { error: 'এই কুপন কোডটি বর্তমানে বন্ধ রয়েছে।' };
      }
      const expiresAt = typeof d.expiresAt === 'string' ? d.expiresAt.trim() : '';
      if (expiresAt) {
        const expDate = new Date(`${expiresAt}T23:59:59`);
        if (!Number.isNaN(expDate.getTime()) && expDate.getTime() < Date.now()) {
          return { error: 'এই কুপন কোডটির মেয়াদ শেষ হয়ে গেছে।' };
        }
      }
      const minOrderAmount = Number(d.minOrderAmount || 0);
      if (subtotal < minOrderAmount) {
        return {
          error: `এই কুপনটি ব্যবহারের জন্য ন্যূনতম ${formatBDT(minOrderAmount)} টাকার অর্ডার করতে হবে।`,
        };
      }
      const coupon: Coupon = {
        code: String(d.code || cleanCode),
        type: d.type === 'fixed' ? 'fixed' : 'percentage',
        value: Number(d.value || 0),
        minOrderAmount,
        maxDiscount: typeof d.maxDiscount === 'number' ? d.maxDiscount : undefined,
        description: typeof d.description === 'string' ? d.description : undefined,
        expiresAt: expiresAt || undefined,
        active: true,
      };
      return { coupon };
    } catch (error) {
      console.error('Coupon lookup error:', error);
      return { error: 'কুপন যাচাই করা যায়নি। আবার চেষ্টা করুন।' };
    }
  };

  const handleOrderConfirmed = async (order: OrderConfirmation): Promise<boolean> => {
    if (!user) return false;
    const orderDocId = order.orderNumber;
    const discountAmount =
      order.couponCode && typeof order.discountAmount === 'number' && order.discountAmount > 0
        ? order.discountAmount
        : 0;
    const payload: Record<string, unknown> = {
      orderNumber: order.orderNumber,
      userId: user.uid,
      customerName: order.customerName.slice(0, 100),
      phone: order.phone.slice(0, 24),
      address: order.address.slice(0, 300),
      city: order.city.slice(0, 80),
      paymentMethod: order.paymentMethod,
      items: order.items.slice(0, 30),
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      total: order.subtotal - discountAmount + order.deliveryFee,
      status: 'Pending',
      placedAt: order.placedAt.slice(0, 40),
      createdAt: serverTimestamp(),
    };
    if (order.whatsappNumber) {
      payload.whatsappNumber = order.whatsappNumber.slice(0, 24);
    }
    if (order.district) {
      payload.district = order.district.slice(0, 60);
    }
    if (order.area) {
      payload.area = order.area.slice(0, 80);
    }
    if (order.trxId) {
      payload.trxId = order.trxId.slice(0, 64);
    }
    if (order.couponCode && discountAmount > 0) {
      payload.couponCode = order.couponCode.trim().toUpperCase().slice(0, 32);
      payload.discountAmount = discountAmount;
    }
    try {
      await setDoc(doc(db, 'orders', orderDocId), payload);
      setSeenOrderSnapshots((prev) => ({
        ...prev,
        [orderDocId]: 'Pending|',
      }));
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `orders/${orderDocId}`);
      return false;
    }
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      handleGoogleSignIn();
      return;
    }
    const cleanComment = reviewMessage.trim();
    if (cleanComment.length < 5) {
      setToastMessage('অনুগ্রহ করে অন্তত ৫ অক্ষরের একটি মন্তব্য লিখুন।');
      return;
    }
    setSubmittingReview(true);
    try {
      const matchedProduct = products.find((p) => p.id === reviewProductId);
      const payload: Record<string, unknown> = {
        userId: user.uid,
        authorName: (user.displayName || 'Verified Buyer').slice(0, 80),
        rating: reviewRating,
        comment: cleanComment.slice(0, 1000),
        approved: false,
        createdAt: serverTimestamp(),
      };
      if (matchedProduct) {
        payload.productId = matchedProduct.id.slice(0, 128);
        payload.productName = matchedProduct.name.slice(0, 120);
      }
      if (reviewOrderRef.trim()) {
        payload.orderRef = reviewOrderRef.trim().slice(0, 32);
      }
      await addDoc(collection(db, 'reviews'), payload);
      setReviewRating(5);
      setReviewProductId('');
      setReviewOrderRef('');
      setReviewMessage('');
      setToastMessage('ধন্যবাদ! আপনার রিভিউ জমা হয়েছে — অ্যাডমিন যাচাইয়ের পর প্রকাশিত হবে।');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
      setToastMessage('রিভিউ জমা দেওয়া যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleToggleReviewApproval = async (review: CustomerReview) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'reviews', review.id), {
        approved: !review.approved,
        updatedAt: serverTimestamp(),
      });
      setToastMessage(!review.approved ? 'রিভিউ প্রকাশিত হয়েছে!' : 'রিভিউ লুকানো হয়েছে');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reviews/${review.id}`);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      setToastMessage('রিভিউ মুছে ফেলা হয়েছে');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
    }
  };

  const handleSeedCatalog = async () => {
    if (!isAdmin) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      OLD_SAMPLE_PRODUCT_IDS.forEach((oldId) => {
        batch.delete(doc(db, 'products', oldId));
      });
      INITIAL_PRODUCTS.forEach((p) => {
        const ref = doc(db, 'products', p.id);
        const docData: Record<string, unknown> = {
          name: p.name.slice(0, 120),
          category: p.category,
          materialSummary: p.materialSummary.slice(0, 160),
          dimensionsLabel: p.dimensionsLabel.slice(0, 80),
          warrantyLabel: UNIVERSAL_WARRANTY_LABEL,
          deliveryInfo: p.deliveryInfo.slice(0, 120),
          price: p.price,
          image: p.image.slice(0, 500),
          inStock: p.inStock,
          description: p.description.slice(0, 1500),
          careNote: p.careNote.slice(0, 500),
          origin: p.origin.slice(0, 120),
          variants: p.variants.slice(0, 6),
          createdAt: serverTimestamp(),
        };
        if (typeof p.originalPrice === 'number') docData.originalPrice = p.originalPrice;
        if (typeof p.onSale === 'boolean') docData.onSale = p.onSale;
        batch.set(ref, docData);
      });
      await batch.commit();
      setToastMessage('Firestore ক্যাটালগ সফলভাবে সিঙ্ক হয়েছে!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    } finally {
      setSeeding(false);
    }
  };

  const handleAddProduct = async (p: Omit<Product, 'id'>) => {
    if (!isAdmin) return;
    try {
      const payload: Record<string, unknown> = {
        name: p.name.slice(0, 120),
        category: p.category,
        materialSummary: p.materialSummary.slice(0, 160),
        dimensionsLabel: p.dimensionsLabel.slice(0, 80),
        warrantyLabel: UNIVERSAL_WARRANTY_LABEL,
        deliveryInfo: p.deliveryInfo.slice(0, 120),
        price: p.price,
        image: p.image.slice(0, 500),
        inStock: p.inStock,
        onSale: Boolean(p.onSale),
        description: p.description.slice(0, 1500),
        careNote: p.careNote.slice(0, 500),
        origin: p.origin.slice(0, 120),
        variants: p.variants.slice(0, 6),
        createdAt: serverTimestamp(),
      };
      if (typeof p.originalPrice === 'number' && p.originalPrice > 0) {
        payload.originalPrice = p.originalPrice;
      }
      if (typeof p.stockCount === 'number' && !Number.isNaN(p.stockCount)) {
        payload.stockCount = Math.max(0, Math.min(10000, Math.floor(p.stockCount)));
      }
      await addDoc(collection(db, 'products'), payload);
      setToastMessage('নতুন পণ্য যোগ করা হয়েছে!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'products');
    }
  };

  const handleUpdateProduct = async (productId: string, p: Omit<Product, 'id'>) => {
    if (!isAdmin) return;
    try {
      const payload: Record<string, unknown> = {
        name: p.name.slice(0, 120),
        category: p.category,
        materialSummary: p.materialSummary.slice(0, 160),
        dimensionsLabel: p.dimensionsLabel.slice(0, 80),
        warrantyLabel: UNIVERSAL_WARRANTY_LABEL,
        deliveryInfo: p.deliveryInfo.slice(0, 120),
        price: p.price,
        originalPrice:
          typeof p.originalPrice === 'number' && p.originalPrice >= 0 ? p.originalPrice : 0,
        image: p.image.slice(0, 500),
        inStock: p.inStock,
        onSale: Boolean(p.onSale),
        description: p.description.slice(0, 1500),
        careNote: p.careNote.slice(0, 500),
        origin: p.origin.slice(0, 120),
        variants: p.variants.slice(0, 6),
        updatedAt: serverTimestamp(),
      };
      if (typeof p.stockCount === 'number' && !Number.isNaN(p.stockCount)) {
        payload.stockCount = Math.max(0, Math.min(10000, Math.floor(p.stockCount)));
      }
      await updateDoc(doc(db, 'products', productId), payload);
      setToastMessage('পণ্যের তথ্য হালনাগাদ হয়েছে!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${productId}`);
    }
  };

  const handleToggleStock = async (product: Product) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'products', product.id), {
        inStock: !product.inStock,
        updatedAt: serverTimestamp(),
      });
      setToastMessage('স্টক অবস্থা হালনাগাদ হয়েছে!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${product.id}`);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'products', productId));
      setToastMessage('পণ্য মুছে ফেলা হয়েছে');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
    }
  };

  const handleUpdateOrderStatus = async (
    orderNumber: string,
    status: OrderStatus,
    adminNote?: string
  ) => {
    if (!isAdmin) return;
    try {
      const payload: Record<string, unknown> = {
        status,
        updatedAt: serverTimestamp(),
      };
      if (typeof adminNote === 'string') {
        payload.adminNote = adminNote.trim().slice(0, 300);
      }
      await updateDoc(doc(db, 'orders', orderNumber), payload);
      setToastMessage(`অর্ডার স্ট্যাটাস: ${status}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderNumber}`);
    }
  };

  const handleCreateCoupon = async (coupon: Omit<Coupon, 'createdAtMs'>) => {
    if (!isAdmin) return;
    const cleanCode = coupon.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!/^[A-Z0-9_-]{3,32}$/.test(cleanCode)) {
      setToastMessage('সঠিক কুপন কোড দিন (৩–৩২ অক্ষর, শুধু ইংরেজি বড় হাতের অক্ষর/সংখ্যা)');
      return;
    }
    const payload: Record<string, unknown> = {
      code: cleanCode,
      type: coupon.type === 'fixed' ? 'fixed' : 'percentage',
      value: Number(coupon.value),
      minOrderAmount: Math.max(0, Number(coupon.minOrderAmount || 0)),
      active: Boolean(coupon.active),
      createdAt: serverTimestamp(),
    };
    if (typeof coupon.maxDiscount === 'number' && coupon.maxDiscount > 0) {
      payload.maxDiscount = coupon.maxDiscount;
    }
    if (coupon.description && coupon.description.trim()) {
      payload.description = coupon.description.trim().slice(0, 200);
    }
    if (coupon.expiresAt && coupon.expiresAt.trim()) {
      payload.expiresAt = coupon.expiresAt.trim().slice(0, 40);
    }
    try {
      await setDoc(doc(db, 'coupons', cleanCode), payload);
      setToastMessage(`কুপন "${cleanCode}" তৈরি হয়েছে!`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `coupons/${cleanCode}`);
    }
  };

  const handleToggleCoupon = async (coupon: Coupon) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'coupons', coupon.code), {
        active: !coupon.active,
        updatedAt: serverTimestamp(),
      });
      setToastMessage(
        !coupon.active
          ? `কুপন "${coupon.code}" সক্রিয় করা হয়েছে`
          : `কুপন "${coupon.code}" বন্ধ করা হয়েছে`
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `coupons/${coupon.code}`);
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'coupons', code));
      setToastMessage(`কুপন "${code}" মুছে ফেলা হয়েছে`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `coupons/${code}`);
    }
  };

  const handleDeleteOrder = async (orderNumber: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'orders', orderNumber));
      setToastMessage(`অর্ডার #${orderNumber} মুছে ফেলা হয়েছে`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `orders/${orderNumber}`);
    }
  };

  const handleCopyrightTap = () => {
    const next = copyrightTaps + 1;
    if (next >= 5) {
      setCopyrightTaps(0);
      setAdminOpen(true);
    } else {
      setCopyrightTaps(next);
    }
  };

  const activeMobileTab = bagOpen
    ? 'cart'
    : accountOpen
      ? 'account'
      : searchOpen
        ? 'search'
        : 'home';

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#171614] pb-15 md:pb-0">
      {/* Slim Dismissible Bengali Announcement Bar */}
      {bannerVisible && (
        <div className="font-bn bg-[#171614] text-[#EFE9DF] text-[12px] h-9 px-4 flex items-center justify-center relative">
          <p className="truncate tracking-[0.02em]">
            সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা · WhatsApp:{' '}
            <span className="font-sans tabular-nums text-[#E8DAC2]">{WHATSAPP_DISPLAY}</span>
          </p>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="নোটিশ বন্ধ করুন"
            className="absolute right-3 w-7 h-7 inline-flex items-center justify-center text-[#EFE9DF]/70 hover:text-white"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <Header
        user={user}
        isAdmin={isAdmin}
        products={products}
        orders={orders}
        unreadOrderCount={unreadOrderCount}
        compareCount={compareProducts.length}
        bagCount={bagCount}
        savedCount={savedIds.length}
        searchOpen={searchOpen}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onToggleSearch={() => setSearchOpen((prev) => !prev)}
        onSelectProduct={handleSelectProduct}
        onOpenCompare={() => setCompareOpen(true)}
        onOpenBag={() => {
          setBagInitialStep('bag');
          setBagOpen(true);
        }}
        onOpenSaved={() => jumpToCategory('Saved')}
        onOpenAssurance={() => setAssuranceOpen(true)}
        onOpenWarrantyPolicy={() => setActivePolicy('warranty')}
        onOpenAbout={() => setAboutOpen(true)}
        onOpenFaq={() => setFaqModalOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onOpenInvoice={(order) => setInvoiceOrder(order)}
        onMarkNotificationsRead={handleMarkNotificationsRead}
        onOpenAdmin={() => setAdminOpen(true)}
        onGoogleSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
        onSelectCategory={jumpToCategory}
      />

      <main className="flex-1">
        {/* 1. Full-Screen Luxury Bengali Hero */}
        <LuxuryHero
          onShopCollection={() =>
            document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })
          }
          onExploreMore={() =>
            document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' })
          }
        />

        {/* 2. Featured Furniture Collections */}
        <CategoryGrid
          activeCategory={activeCategory}
          onSelectCategory={jumpToCategory}
        />

        {/* 3. Best Selling Products */}
        <section
          id="best-sellers"
          className="bg-[#FAF8F4] border-y border-[#E5DFD5] py-16 sm:py-24"
        >
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 sm:pb-12 border-b border-[#E5DFD5]">
              <div className="space-y-2">
                <p className="font-bn text-xs font-medium tracking-[0.06em] text-[#967447]">
                  গ্রাহকদের পছন্দের শীর্ষে
                </p>
                <h2 className="font-bn-serif text-3xl sm:text-4xl font-semibold text-[#171614] leading-[1.3]">
                  সেরা বিক্রিত ফার্নিচার
                </h2>
              </div>
              <button
                type="button"
                onClick={() => jumpToCategory('All')}
                className="font-bn inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#171614] hover:text-[#967447] transition-colors self-start sm:self-auto"
              >
                <span>সম্পূর্ণ ক্যাটালগ দেখুন</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="pt-8 sm:pt-10">
              {!productsLoaded ? (
                <ProductSkeletonGrid count={4} />
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
                  {bestSellers.map((product) => (
                    <ProductCard
                      key={`best-${product.id}`}
                      product={product}
                      isSaved={savedIds.includes(product.id)}
                      isCompared={compareIds.includes(product.id)}
                      onSelect={handleSelectProduct}
                      onToggleSave={handleToggleSave}
                      onToggleCompare={handleToggleCompare}
                      onAddToBag={handleAddToBag}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. Exclusive Offers Editorial Split */}
        <section id="offers" className="bg-[#FFFFFF] py-16 sm:py-24">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border border-[#E5DFD5] bg-[#FAF8F4]">
              <div className="lg:col-span-7 overflow-hidden bg-[#F2EDE4]">
                <ResilientImage
                  src={EXCLUSIVE_OFFER_IMAGE}
                  alt="FurniSpot বিশেষ অফার ডাইনিং কালেকশন"
                  fallbackTitle="FurniSpot Exclusive Offers"
                  className="w-full h-full aspect-[16/10] lg:aspect-auto lg:min-h-[460px] object-cover"
                />
              </div>

              <div className="lg:col-span-5 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-6 font-bn">
                <p className="text-xs font-medium tracking-[0.06em] text-[#967447]">
                  বিশেষ অফারসমূহ
                </p>

                <h2 className="font-bn-serif text-3xl sm:text-4xl lg:text-[40px] font-semibold leading-[1.3] text-[#171614]">
                  নান্দনিক ডাইনিং সেটে দারুণ সাশ্রয়
                </h2>

                <p className="text-sm leading-[1.85] text-[#544F48]">
                  সরাসরি আমাদের উত্তরা ওয়ার্কশপ থেকে সাশ্রয়ী দামে ডাইনিং সেট, রিডিং টেবিল এবং রাউন্ড টি টেবিল
                  {maxSavings > 0 ? (
                    <>
                      {' '}
                      — নির্বাচিত পণ্যে <span className="font-sans font-semibold text-[#171614] tabular-nums">{formatBDT(maxSavings)}</span> পর্যন্ত ছাড়।
                    </>
                  ) : (
                    '।'
                  )}
                </p>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#E5DFD5] text-xs">
                  <div>
                    <p className="font-bn-serif text-2xl font-semibold text-[#171614]">
                      ২ বছর
                    </p>
                    <p className="text-[#686259] mt-0.5">রিপ্লেসমেন্ট ওয়ারেন্টি (সকল পণ্যে)</p>
                  </div>
                  <div>
                    <p className="font-bn-serif text-2xl font-semibold text-[#171614]">
                      সারা দেশে
                    </p>
                    <p className="text-[#686259] mt-0.5">ক্যাশ অন ডেলিভারি সুবিধা</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => jumpToCategory('Dining Set')}
                    className="h-11 px-6 bg-[#171614] text-[#FAF8F4] text-sm font-semibold hover:bg-[#967447] transition-colors"
                  >
                    অফার দেখুন
                  </button>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      'Hello FurniSpot! I would like to know more about your current dining set offers.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-6 border border-[#171614] text-[#171614] text-sm font-semibold hover:bg-[#171614] hover:text-white inline-flex items-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>WhatsApp-এ জানুন</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. New Arrivals */}
        <section id="new-arrivals" className="bg-[#FFFFFF] pb-16 sm:pb-24">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 sm:pb-12 border-b border-[#E5DFD5]">
              <div className="space-y-2">
                <p className="font-bn text-xs font-medium tracking-[0.06em] text-[#967447]">
                  নতুন ডিজাইন সংযোজন
                </p>
                <h2 className="font-bn-serif text-3xl sm:text-4xl font-semibold text-[#171614] leading-[1.3]">
                  নতুন কালেকশন
                </h2>
              </div>
              <p className="font-bn text-xs sm:text-sm text-[#686259] max-w-sm leading-[1.75]">
                আধুনিক অ্যাপার্টমেন্টের উপযোগী কমপ্যাক্ট স্টাডি ডেস্ক, মার্বেল-ফিনিশ টেবিল ও রুচিশীল চেয়ার।
              </p>
            </div>

            <div className="pt-8 sm:pt-10">
              {!productsLoaded ? (
                <ProductSkeletonGrid count={4} />
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
                  {newArrivals.map((product) => (
                    <ProductCard
                      key={`new-${product.id}`}
                      product={product}
                      labelTag="নতুন"
                      isSaved={savedIds.includes(product.id)}
                      isCompared={compareIds.includes(product.id)}
                      onSelect={handleSelectProduct}
                      onToggleSave={handleToggleSave}
                      onToggleCompare={handleToggleCompare}
                      onAddToBag={handleAddToBag}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 6. Complete Catalog with Subcategories, Filters, Price, Color, Availability & Sort */}
        <section
          id="collection"
          className="bg-[#FAF8F4] border-t border-[#E5DFD5] py-16 sm:py-24"
        >
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-8 border-b border-[#E5DFD5]">
              <div className="space-y-2">
                <p className="font-bn text-xs font-medium tracking-[0.06em] text-[#967447]">
                  সম্পূর্ণ ক্যাটালগ
                </p>
                <h2 className="font-bn-serif text-3xl sm:text-4xl font-semibold text-[#171614] leading-[1.3]">
                  আমাদের সকল ফার্নিচার
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 font-bn">
                <div className="relative flex-1 sm:flex-initial min-w-[200px]">
                  <Search
                    className="w-4 h-4 text-[#686259] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="পণ্য খুঁজুন..."
                    aria-label="পণ্য ফিল্টার করুন"
                    className="h-10 w-full sm:w-52 pl-9 pr-3 text-xs bg-white border border-[#DED7CB] focus-visible:outline-2 focus-visible:outline-[#171614]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setFiltersOpen((prev) => !prev)}
                  aria-expanded={filtersOpen}
                  className={`h-10 px-3.5 text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    filtersOpen || activeFilterCount > 0
                      ? 'bg-[#171614] text-[#FAF8F4] border-[#171614]'
                      : 'bg-white text-[#171614] border-[#DED7CB] hover:border-[#171614]'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    ফিল্টার{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                  </span>
                </button>

                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as SortOption)}
                  aria-label="পণ্য সাজান"
                  className="h-10 px-3 text-xs bg-white border border-[#DED7CB] focus-visible:outline-2 focus-visible:outline-[#171614]"
                >
                  <option value="featured">বাছাইকৃত (Featured)</option>
                  <option value="newest">নতুন পণ্য আগে</option>
                  <option value="popularity">জনপ্রিয়তা অনুযায়ী</option>
                  <option value="price-asc">দাম: কম থেকে বেশি</option>
                  <option value="price-desc">দাম: বেশি থেকে কম</option>
                </select>
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex items-center justify-between gap-4 pt-6 pb-4 overflow-x-auto">
              <div
                role="tablist"
                aria-label="ফার্নিচার ক্যাটাগরি"
                className="font-bn inline-flex items-center gap-1 p-1 bg-[#EFEAE0] shrink-0"
              >
                {FILTER_TABS.map((tab) => {
                  const isActive = activeCategory === tab.id;
                  const label =
                    tab.id === 'Saved' && savedIds.length > 0
                      ? `${tab.label} (${savedIds.length})`
                      : tab.label;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveCategory(tab.id);
                        setActiveSubcategory('All');
                      }}
                      className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-white text-[#171614]'
                          : 'text-[#686259] hover:text-[#171614]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <p className="font-bn hidden sm:block text-xs text-[#686259] tabular-nums whitespace-nowrap shrink-0">
                মোট <span className="font-sans font-semibold text-[#171614]">{filteredProducts.length}</span> টি পণ্য
              </p>
            </div>

            {/* Subcategory Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-6">
              {SUBCATEGORY_OPTIONS.map((sub) => {
                const isSelected = activeSubcategory === sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setActiveSubcategory(sub)}
                    className={`px-3 py-1.5 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'border-[#171614] bg-[#171614] text-[#FAF8F4]'
                        : 'border-[#DED7CB] bg-white text-[#544F48] hover:border-[#171614]'
                    }`}
                  >
                    {sub === 'All' ? 'All Subcategories' : sub}
                  </button>
                );
              })}
            </div>

            {/* Collapsible Advanced Filter Drawer */}
            {filtersOpen && (
              <div className="mb-8 p-5 sm:p-6 bg-white border border-[#E5DFD5] grid grid-cols-1 md:grid-cols-12 gap-6 font-bn">
                <div className="md:col-span-4 space-y-2">
                  <p className="text-xs font-semibold text-[#171614]">মূল্য সীমা (BDT)</p>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="number"
                      min={0}
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      placeholder="সর্বনিম্ন (৳)"
                      className="font-sans w-full h-10 px-3 text-xs border border-[#DED7CB]"
                    />
                    <span className="text-xs text-[#8A8277]">—</span>
                    <input
                      type="number"
                      min={0}
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      placeholder="সর্বোচ্চ (৳)"
                      className="font-sans w-full h-10 px-3 text-xs border border-[#DED7CB]"
                    />
                  </div>
                </div>

                <div className="md:col-span-5 space-y-2">
                  <p className="text-xs font-semibold text-[#171614]">রঙ / ফিনিশ</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedColor('All')}
                      className={`px-3 py-1.5 text-[11px] border ${
                        selectedColor === 'All'
                          ? 'border-[#171614] bg-[#FAF8F4] font-semibold'
                          : 'border-[#E5DFD5] text-[#686259]'
                      }`}
                    >
                      সব রঙ
                    </button>
                    {availableColors.slice(0, 8).map((c) => (
                      <button
                        key={c.label}
                        type="button"
                        onClick={() => setSelectedColor(c.label)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-sans border ${
                          selectedColor === c.label
                            ? 'border-[#171614] bg-[#FAF8F4] font-semibold'
                            : 'border-[#E5DFD5] text-[#686259]'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/15"
                          style={{ backgroundColor: c.hex }}
                          aria-hidden="true"
                        />
                        <span>{c.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-3 flex flex-col justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#171614] cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="w-4 h-4 accent-[#171614]"
                    />
                    <span>শুধু স্টকে থাকা পণ্য</span>
                  </label>

                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="h-9 px-4 text-xs font-semibold border border-[#DED7CB] hover:border-[#171614] bg-[#FAF8F4] self-start md:self-end"
                  >
                    ফিল্টার রিসেট করুন
                  </button>
                </div>
              </div>
            )}

            {!productsLoaded ? (
              <ProductSkeletonGrid count={8} />
            ) : filteredProducts.length === 0 ? (
              <div className="font-bn py-16 text-center border border-[#E5DFD5] bg-white">
                <p className="font-bn-serif text-2xl font-semibold text-[#171614]">
                  আপনার ফিল্টার অনুযায়ী কোনো পণ্য পাওয়া যায়নি
                </p>
                <p className="text-xs text-[#686259] mt-2">
                  অন্য কোনো নাম বা ফিল্টার দিয়ে চেষ্টা করুন।
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-5 h-10 px-6 text-xs font-semibold bg-[#171614] text-[#FAF8F4] hover:bg-[#967447] transition-colors"
                >
                  সব পণ্য দেখুন
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isSaved={savedIds.includes(product.id)}
                    isCompared={compareIds.includes(product.id)}
                    onSelect={handleSelectProduct}
                    onToggleSave={handleToggleSave}
                    onToggleCompare={handleToggleCompare}
                    onAddToBag={handleAddToBag}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 7. Customer Trust Section — 6 Core FurniSpot Promises */}
        <section
          id="trust"
          className="bg-[#FFFFFF] border-t border-[#E5DFD5] py-16 sm:py-24 font-bn"
        >
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 sm:pb-12 border-b border-[#E5DFD5]">
              <div className="max-w-xl space-y-2">
                <p className="text-xs font-medium tracking-[0.06em] text-[#967447]">
                  গ্রাহক আস্থা ও প্রতিশ্রুতি
                </p>
                <h2 className="font-bn-serif text-3xl sm:text-4xl font-semibold text-[#171614] leading-[1.3]">
                  কেন বেছে নেবেন FurniSpot
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActivePolicy('warranty')}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#967447] hover:text-[#171614] transition-colors self-start sm:self-auto"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>ওয়ারেন্টি নীতিমালা দেখুন</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-l border-t border-[#E5DFD5] mt-8">
              {[
                {
                  icon: ShieldCheck,
                  title: 'প্রতিটি পণ্যে ২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি',
                  desc: 'কাঠ, প্লাস্টিক, মেটাল, চেয়ার, ডাইনিং সেট, টেবিল ও বুকশেলফসহ সকল ফার্নিচারে প্রযোজ্য।',
                },
                {
                  icon: Truck,
                  title: 'সারা বাংলাদেশে ডেলিভারি',
                  desc: 'যত্নসহকারে প্যাকেজিং করে ঢাকা থেকে দেশের প্রতিটি জেলায় নিরাপদ হোম ডেলিভারি।',
                },
                {
                  icon: Wallet,
                  title: 'ক্যাশ অন ডেলিভারি সুবিধা (যেখানে উপলব্ধ)',
                  desc: 'পণ্য হাতে পেয়ে মূল্য পরিশোধের সুবিধা অথবা bKash ও Nagad-এ সহজ পেমেন্ট।',
                },
                {
                  icon: Sparkles,
                  title: 'মানসম্মত ফার্নিচার',
                  desc: 'দৈনন্দিন ব্যবহারের জন্য মজবুত, টেকসই ও রুচিশীল ডিজাইনে তৈরি আসবাবপত্র।',
                },
                {
                  icon: ShoppingBag,
                  title: 'সহজ অর্ডার ব্যবস্থা',
                  desc: 'মাত্র কয়েক ক্লিকে ওয়েবসাইট থেকে অথবা সরাসরি WhatsApp-এ অর্ডার করুন।',
                },
                {
                  icon: Headphones,
                  title: 'কাস্টমার সাপোর্ট',
                  desc: 'যেকোনো প্রশ্ন বা অর্ডার সহায়তায় সরাসরি WhatsApp করুন: 01619104319।',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-7 sm:p-8 border-r border-b border-[#E5DFD5] bg-white hover:bg-[#FAF8F4] transition-colors space-y-3"
                  >
                    <Icon className="w-5 h-5 text-[#967447] stroke-[1.5]" aria-hidden="true" />
                    <h3 className="font-bn-serif text-xl sm:text-[22px] font-semibold text-[#171614] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#686259] leading-[1.8]">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Recently Viewed Products (only displayed when user has real view history) */}
        {recentlyViewedProducts.length > 0 && (
          <section
            id="recently-viewed"
            aria-label="সম্প্রতি দেখা পণ্যসমূহ"
            className="bg-[#FFFFFF] border-t border-[#E5DFD5] py-14 sm:py-20 font-bn"
          >
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
              <div className="flex items-end justify-between gap-4 pb-8 border-b border-[#E5DFD5]">
                <div className="space-y-1.5">
                  <p className="text-xs font-medium tracking-[0.06em] text-[#967447] inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>আপনার ব্রাউজিং ইতিহাস</span>
                  </p>
                  <h2 className="font-bn-serif text-2xl sm:text-3xl font-semibold text-[#171614]">
                    সম্প্রতি দেখা পণ্য
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setRecentlyViewedIds([])}
                  className="text-xs font-medium text-[#686259] hover:text-[#171614] transition-colors whitespace-nowrap"
                >
                  ইতিহাস মুছুন
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 pt-8">
                {recentlyViewedProducts.slice(0, 4).map((product) => (
                  <ProductCard
                    key={`recent-${product.id}`}
                    product={product}
                    isSaved={savedIds.includes(product.id)}
                    isCompared={compareIds.includes(product.id)}
                    onSelect={handleSelectProduct}
                    onToggleSave={handleToggleSave}
                    onToggleCompare={handleToggleCompare}
                    onAddToBag={handleAddToBag}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 8. Real Customer Delivery Gallery */}
        <section
          id="gallery"
          className="bg-[#FAF8F4] border-t border-[#E5DFD5] py-16 sm:py-24"
        >
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 sm:pb-12 border-b border-[#E5DFD5]">
              <div className="space-y-2">
                <p className="font-bn text-xs font-medium tracking-[0.06em] text-[#967447]">
                  সাজানো ঘরসমূহ
                </p>
                <h2 className="font-bn-serif text-3xl sm:text-4xl font-semibold text-[#171614] leading-[1.3]">
                  ডেলিভারি ও ইন্টেরিয়র গ্যালারি
                </h2>
              </div>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  'Hello FurniSpot! I would like to share a delivery photo of my FurniSpot furniture.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bn inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#171614] hover:text-[#967447] transition-colors self-start md:self-auto"
              >
                <span>আপনার ঘরের ছবি শেয়ার করুন</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-8 sm:pt-10">
              {DELIVERY_GALLERY.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setGalleryItem(item)}
                  className="group text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#967447]"
                >
                  <div className="overflow-hidden aspect-[4/3] bg-[#F2EDE4] border border-[#E5DFD5]">
                    <ResilientImage
                      src={item.image}
                      alt={item.title}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                  </div>
                  <div className="pt-3 space-y-0.5">
                    <p className="text-[11px] text-[#967447] font-medium">{item.location}</p>
                    <p className="font-serif text-xl font-medium text-[#171614] group-hover:text-[#967447] transition-colors">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#686259]">{item.subtitle}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 9. Real Customer Reviews (Zero Fake Reviews — Firestore Moderated) */}
        <section
          id="testimonials"
          className="bg-[#FFFFFF] border-t border-[#E5DFD5] py-16 sm:py-24 font-bn"
        >
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-medium tracking-[0.06em] text-[#967447]">
                  গ্রাহকদের মতামত
                </p>
                <h2 className="font-bn-serif text-3xl sm:text-4xl font-semibold text-[#171614] leading-[1.3]">
                  সত্যিকারের অভিজ্ঞতা, কোনো বানানো রিভিউ নয়
                </h2>
                <p className="text-sm text-[#544F48] leading-[1.85] max-w-md">
                  FurniSpot কখনো কৃত্রিম স্টার রেটিং বা ভুয়া রিভিউ প্রকাশ করে না। কেবল প্রকৃত গ্রাহকদের পাঠানো ও যাচাইকৃত মতামতই এখানে প্রকাশিত হয়।
                </p>

                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    'Hello FurniSpot! I would like to share my experience with my recent furniture order.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#1B4D34] hover:underline pt-1"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp-এও মতামত পাঠাতে পারেন ({WHATSAPP_DISPLAY})</span>
                </a>
              </div>

              <div className="lg:col-span-7 bg-[#FAF8F4] border border-[#E5DFD5] p-6 sm:p-8">
                <h3 className="font-bn-serif text-2xl font-semibold text-[#171614]">
                  আপনার অভিজ্ঞতা লিখুন
                </h3>
                <p className="text-xs text-[#686259] mt-1 mb-5">
                  আপনার রিভিউ সরাসরি সংরক্ষিত হবে এবং অ্যাডমিন যাচাইয়ের পর ওয়েবসাইটে প্রকাশিত হবে।
                </p>

                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-[#171614] mb-1.5">রেটিং দিন</p>
                    <div className="inline-flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          aria-label={`${star} স্টার`}
                          className="p-1 text-[#967447] hover:scale-110 transition-transform"
                        >
                          <Star
                            className={`w-5 h-5 ${star <= reviewRating ? 'fill-[#967447]' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="rv-prod" className="block text-xs font-semibold text-[#171614] mb-1.5">
                        পণ্য নির্বাচন করুন (ঐচ্ছিক)
                      </label>
                      <select
                        id="rv-prod"
                        value={reviewProductId}
                        onChange={(e) => setReviewProductId(e.target.value)}
                        className="font-sans w-full h-10 px-3 text-xs bg-white border border-[#DED7CB]"
                      >
                        <option value="">Select product (optional)</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="rv-order" className="block text-xs font-semibold text-[#171614] mb-1.5">
                        অর্ডার নম্বর (ঐচ্ছিক)
                      </label>
                      <input
                        id="rv-order"
                        type="text"
                        value={reviewOrderRef}
                        onChange={(e) => setReviewOrderRef(e.target.value)}
                        placeholder="FS-1234"
                        className="font-sans w-full h-10 px-3 text-sm bg-white border border-[#DED7CB]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="rv-msg" className="block text-xs font-semibold text-[#171614] mb-1.5">
                      আপনার মন্তব্য *
                    </label>
                    <textarea
                      id="rv-msg"
                      rows={3}
                      required
                      value={reviewMessage}
                      onChange={(e) => setReviewMessage(e.target.value)}
                      placeholder="ডেলিভারি, ফিনিশিং বা মান সম্পর্কে আপনার বাস্তব অভিজ্ঞতা লিখুন..."
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#DED7CB] resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="h-11 px-6 bg-[#171614] text-[#FAF8F4] text-sm font-semibold hover:bg-[#967447] disabled:opacity-50 inline-flex items-center gap-2 transition-colors"
                  >
                    <span>
                      {!user
                        ? 'রিভিউ লিখতে Google দিয়ে লগইন করুন'
                        : submittingReview
                          ? 'জমা হচ্ছে...'
                          : 'রিভিউ জমা দিন'}
                    </span>
                  </button>
                </form>
              </div>
            </div>

            {/* Published Real Reviews List */}
            {approvedReviews.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-[#E5DFD5]">
                {approvedReviews.slice(0, 6).map((rev) => (
                  <article
                    key={rev.id}
                    className="bg-[#FAF8F4] border border-[#E5DFD5] p-6 space-y-3"
                  >
                    <div className="flex items-center gap-0.5 text-[#967447]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-[#967447]' : 'text-[#DED7CB]'}`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="text-sm text-[#4F4A43] leading-[1.8]">“{rev.comment}”</p>
                    <div className="pt-2 border-t border-[#E5DFD5] text-xs">
                      <p className="font-semibold text-[#171614]">{rev.authorName}</p>
                      {rev.productName && (
                        <p className="font-sans text-[#686259] text-[11px]">{rev.productName}</p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="border-t border-[#E5DFD5] pt-8 text-center">
                <p className="text-xs text-[#686259]">
                  এখনো কোনো যাচাইকৃত রিভিউ প্রকাশিত হয়নি — প্রথম প্রকৃত ক্রেতার রিভিউটি হতে পারে আপনার!
                </p>
              </div>
            )}
          </div>
        </section>

        {/* 10. Furniture Inspiration & Blog Guides */}
        <InspirationSection onSelectArticle={setActiveArticle} />

        {/* 11. Frequently Asked Questions */}
        <FaqSection onOpenFullFaq={() => setFaqModalOpen(true)} />

        {/* 11. Showroom, Contact & Trusted Payment Options */}
        <section
          id="contact"
          className="bg-[#FAF8F4] border-t border-[#E5DFD5] py-16 sm:py-24 font-bn"
        >
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 space-y-14">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <p className="text-xs font-medium tracking-[0.06em] text-[#967447]">
                সরাসরি যোগাযোগ
              </p>
              <h2 className="font-bn-serif text-3xl sm:text-4xl font-semibold text-[#171614] leading-[1.3]">
                আমাদের শোরুম ও সহায়তা কেন্দ্র
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-8 border border-[#E5DFD5] space-y-3">
                <MapPin className="w-5 h-5 text-[#967447] stroke-[1.5]" aria-hidden="true" />
                <h3 className="font-bn-serif text-2xl font-semibold text-[#171614]">
                  উত্তরা শোরুম
                </h3>
                <p className="font-sans text-sm text-[#544F48] leading-relaxed">
                  {SHOWROOM_ADDRESS}
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOWROOM_ADDRESS)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171614] hover:text-[#967447] pt-1"
                >
                  <span>Google Maps-এ দেখুন</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  'Hello FurniSpot! I would like to inquire about your furniture collection.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white p-8 border border-[#E5DFD5] hover:border-[#171614] space-y-3 transition-colors block"
              >
                <Phone className="w-5 h-5 text-[#967447] stroke-[1.5]" aria-hidden="true" />
                <h3 className="font-bn-serif text-2xl font-semibold text-[#171614]">
                  WhatsApp অর্ডার
                </h3>
                <p className="font-sans text-sm font-medium text-[#1B4D34] tabular-nums">
                  {WHATSAPP_INTL}
                </p>
                <p className="text-xs text-[#686259] leading-relaxed">
                  সরাসরি অর্ডার, কাস্টম ফিনিশ ও সারা দেশে ডেলিভারির সময় জানতে যোগাযোগ করুন।
                </p>
              </a>

              <a
                href={`mailto:${STORE_EMAIL}`}
                className="bg-white p-8 border border-[#E5DFD5] hover:border-[#171614] space-y-3 transition-colors block"
              >
                <Mail className="w-5 h-5 text-[#967447] stroke-[1.5]" aria-hidden="true" />
                <h3 className="font-bn-serif text-2xl font-semibold text-[#171614]">
                  ইমেইল যোগাযোগ
                </h3>
                <p className="font-sans text-sm text-[#544F48] break-all">{STORE_EMAIL}</p>
                <p className="text-xs text-[#686259] leading-relaxed">
                  অফিস/বাল্ক অর্ডার ও শোরুম অ্যাপয়েন্টমেন্টের জন্য আমাদের ইমেইল করুন।
                </p>
              </a>
            </div>

            {/* Quiet Payment Strip */}
            <div className="pt-8 border-t border-[#E5DFD5] flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs font-semibold text-[#686259]">গ্রহণযোগ্য পেমেন্ট মাধ্যম</p>
              <div className="font-sans flex flex-wrap items-center gap-6 text-xs font-semibold text-[#171614]">
                <span>Cash on Delivery</span>
                <span className="text-[#DED7CB]" aria-hidden="true">·</span>
                <span>bKash</span>
                <span className="text-[#DED7CB]" aria-hidden="true">·</span>
                <span>Nagad</span>
                <span className="text-[#DED7CB]" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#686259]" aria-hidden="true" />
                  <span>VISA / Mastercard</span>
                </span>
                <span className="text-[#DED7CB]" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#686259]" aria-hidden="true" />
                  <span>Bank Transfer</span>
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Luxury Charcoal Footer */}
      <footer className="bg-[#171614] text-[#D7D1C7] pt-16 pb-10 font-bn">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4 lg:col-span-1">
            <div className="flex items-center gap-3">
              <img
                src={BRAND_LOGO}
                alt="FurniSpot"
                className="w-11 h-11 rounded-full object-cover bg-[#252320] border border-[#967447]/60"
              />
              <div>
                <p className="font-serif text-2xl font-medium text-white leading-none">
                  Furni<span className="text-[#C8A670]">Spot</span>
                </p>
                <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#C8A670] mt-1">
                  Comfort Meets Style
                </p>
              </div>
            </div>
            <p className="text-xs text-[#A8A095] leading-[1.8] max-w-xs">
              আপনার স্বপ্নের ঘরের জন্য আধুনিক ও দীর্ঘস্থায়ী ফার্নিচার — উত্তরা, ঢাকা থেকে সারা বাংলাদেশে নিরাপদ ডেলিভারি।
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <p className="text-[12px] font-semibold text-[#FFFFFF]">কালেকশন</p>
            <div className="font-sans flex flex-col items-start gap-2.5 text-[#A8A095]">
              {(['Dining Set', 'Chair', 'Bookshelf', 'Almira'] as ProductCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => jumpToCategory(cat)}
                  className="hover:text-[#E8DAC2] transition-colors"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <p className="text-[12px] font-semibold text-[#FFFFFF]">গ্রাহক সেবা ও নীতিমালা</p>
            <div className="flex flex-col items-start gap-2.5 text-[#A8A095]">
              <button
                type="button"
                onClick={() => setActivePolicy('warranty')}
                className="text-[#E8DAC2] font-semibold hover:text-white transition-colors"
              >
                ওয়ারেন্টি নীতিমালা
              </button>
              <button
                type="button"
                onClick={() => setAssuranceOpen(true)}
                className="hover:text-[#E8DAC2] transition-colors"
              >
                ডেলিভারি ও সেবা তথ্য
              </button>
              <button
                type="button"
                onClick={() => setActivePolicy('return-refund')}
                className="hover:text-[#E8DAC2] transition-colors"
              >
                রিটার্ন ও রিপ্লেসমেন্ট নীতিমালা
              </button>
              <button
                type="button"
                onClick={() => setActivePolicy('privacy')}
                className="hover:text-[#E8DAC2] transition-colors"
              >
                গোপনীয়তা নীতিমালা (Privacy)
              </button>
              <button
                type="button"
                onClick={() => setActivePolicy('terms')}
                className="hover:text-[#E8DAC2] transition-colors"
              >
                শর্তাবলি (Terms)
              </button>
              <button
                type="button"
                onClick={() => setAboutOpen(true)}
                className="hover:text-[#E8DAC2] transition-colors"
              >
                আমাদের সম্পর্কে (About FurniSpot)
              </button>
              <a href="#inspiration" className="hover:text-[#E8DAC2] transition-colors">
                ব্লগ ও ডিজাইন গাইড
              </a>
              <button
                type="button"
                onClick={() => setFaqModalOpen(true)}
                className="hover:text-[#E8DAC2] transition-colors"
              >
                সাধারণ প্রশ্নোত্তর (FAQ)
              </button>
            </div>
          </div>

          <div className="space-y-2.5 text-xs text-[#A8A095]">
            <p className="text-[12px] font-semibold text-[#FFFFFF] pb-0.5">অর্ডার ও পেমেন্ট</p>
            <p className="font-sans">
              WhatsApp: <strong className="text-[#E8DAC2] tabular-nums">{WHATSAPP_DISPLAY}</strong>
            </p>
            <p className="font-sans">
              bKash Personal: <strong className="text-white tabular-nums">{BKASH_NUMBER}</strong>
            </p>
            <p className="font-sans">
              Nagad Personal: <strong className="text-white tabular-nums">{NAGAD_NUMBER}</strong>
            </p>
            <p className="font-sans pt-1 break-all">{STORE_EMAIL}</p>
          </div>
        </div>

        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 mt-12 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#8A8277] gap-3">
          <div onClick={handleCopyrightTap} className="font-sans select-none cursor-default">
            © {new Date().getFullYear()} FurniSpot. সর্বস্বত্ব সংরক্ষিত। সারা বাংলাদেশে ডেলিভারি।
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="text-[#C8A670] font-semibold hover:underline transition-colors"
            >
              অ্যাডমিন প্যানেল
            </button>
          )}
        </div>
      </footer>

      <BackToTopButton />

      {/* Restrained Floating WhatsApp Button */}
      <button
        type="button"
        onClick={() => setChatOpen(true)}
        aria-label="WhatsApp-এ FurniSpot-এর সাথে কথা বলুন"
        className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 w-13 h-13 rounded-full bg-[#1B4D34] hover:bg-[#153D29] text-[#FAF8F4] shadow-[0_8px_24px_rgba(23,22,20,0.28)] inline-flex items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95"
      >
        <MessageCircle className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
      </button>

      <MobileBottomNav
        bagCount={bagCount}
        activeTab={activeMobileTab}
        onHome={() => {
          setBagOpen(false);
          setAccountOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onCart={() => {
          setAccountOpen(false);
          setBagInitialStep('bag');
          setBagOpen(true);
        }}
        onAccount={() => {
          setBagOpen(false);
          setAccountOpen(true);
        }}
        onSearch={() => {
          setBagOpen(false);
          setAccountOpen(false);
          setSearchOpen(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <ProductDetailModal
        product={selectedProduct}
        allProducts={products}
        isSaved={selectedProduct ? savedIds.includes(selectedProduct.id) : false}
        isCompared={selectedProduct ? compareIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onSelectProduct={handleSelectProduct}
        onOpenWarrantyPolicy={() => setActivePolicy('warranty')}
        onToggleSave={handleToggleSave}
        onToggleCompare={handleToggleCompare}
        onAddToBag={handleAddToBag}
        onBuyNow={handleBuyNow}
      />

      <CompareBar
        products={compareProducts}
        onOpenCompare={() => setCompareOpen(true)}
        onRemove={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
        onClear={() => setCompareIds([])}
      />

      <CompareModal
        isOpen={compareOpen}
        products={compareProducts}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
        onSelectProduct={(p) => {
          setCompareOpen(false);
          handleSelectProduct(p);
        }}
        onAddToBag={handleAddToBag}
        onOpenWarrantyPolicy={() => setActivePolicy('warranty')}
      />

      <DeliveryGalleryModal
        item={galleryItem}
        onClose={() => setGalleryItem(null)}
        onViewProduct={handleViewProductById}
      />

      <CartDrawer
        isOpen={bagOpen}
        initialStep={bagInitialStep}
        user={user}
        items={cart}
        onClose={() => {
          setBagOpen(false);
          setBagInitialStep('bag');
        }}
        onGoogleSignIn={handleGoogleSignIn}
        onOpenWarrantyPolicy={() => setActivePolicy('warranty')}
        onOpenInvoice={(order) => setInvoiceOrder(order)}
        onValidateCoupon={handleValidateCoupon}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setCart([])}
        onOrderConfirmed={handleOrderConfirmed}
      />

      <AdminDashboardModal
        isOpen={adminOpen}
        user={user}
        isAdmin={isAdmin}
        hasFirestoreProducts={hasFirestoreProducts}
        hasOldSampleProducts={hasOldSampleProducts}
        seeding={seeding}
        products={products}
        orders={orders}
        customers={customers}
        reviews={reviews}
        coupons={coupons}
        onClose={() => setAdminOpen(false)}
        onGoogleSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
        onSeedCatalog={handleSeedCatalog}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onToggleStock={handleToggleStock}
        onDeleteProduct={handleDeleteProduct}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onOpenInvoice={(order) => setInvoiceOrder(order)}
        onDeleteOrder={handleDeleteOrder}
        onToggleReviewApproval={handleToggleReviewApproval}
        onDeleteReview={handleDeleteReview}
        onCreateCoupon={handleCreateCoupon}
        onToggleCoupon={handleToggleCoupon}
        onDeleteCoupon={handleDeleteCoupon}
      />

      <ChatSupportModal isOpen={chatOpen} onClose={() => setChatOpen(false)} />

      <AccountOrdersModal
        isOpen={accountOpen}
        user={user}
        isAdmin={isAdmin}
        orders={orders}
        onClose={() => setAccountOpen(false)}
        onGoogleSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenInvoice={(order) => setInvoiceOrder(order)}
      />

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />

      <AboutBrandModal
        isOpen={aboutOpen}
        onClose={() => setAboutOpen(false)}
        onOpenWarrantyPolicy={() => {
          setAboutOpen(false);
          setActivePolicy('warranty');
        }}
        onExploreCollection={() => {
          setAboutOpen(false);
          document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <FaqModal isOpen={faqModalOpen} onClose={() => setFaqModalOpen(false)} />

      <ArticleModal
        article={activeArticle}
        allProducts={products}
        onClose={() => setActiveArticle(null)}
        onSelectProduct={(p) => {
          setActiveArticle(null);
          handleSelectProduct(p);
        }}
      />

      <AssuranceModal
        isOpen={assuranceOpen}
        onClose={() => setAssuranceOpen(false)}
      />

      <PolicyModal
        policyKey={activePolicy}
        onClose={() => setActivePolicy(null)}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="font-bn fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#171614] text-[#FAF8F4] text-xs font-medium tracking-wide px-5 py-2.5 shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
