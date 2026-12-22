import { useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Database,
  FileText,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import type {
  Coupon,
  CustomerProfile,
  CustomerReview,
  OrderConfirmation,
  OrderStatus,
  Product,
  ProductCategory,
} from '../types/store';
import {
  PRODUCT_IMAGE_PRESETS,
  SHOWCASE_CATEGORIES,
  UNIVERSAL_WARRANTY_LABEL,
  formatBDT,
} from '../data/catalog';
import { ADMIN_EMAIL } from '../lib/firebase';

interface AdminDashboardModalProps {
  isOpen: boolean;
  user: FirebaseUser | null;
  isAdmin: boolean;
  hasFirestoreProducts: boolean;
  hasOldSampleProducts: boolean;
  seeding: boolean;
  products: Product[];
  orders: OrderConfirmation[];
  customers: CustomerProfile[];
  reviews: CustomerReview[];
  coupons: Coupon[];
  onClose: () => void;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  onSeedCatalog: () => void;
  onAddProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  onUpdateProduct: (productId: string, product: Omit<Product, 'id'>) => Promise<void>;
  onToggleStock: (product: Product) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onUpdateOrderStatus: (
    orderNumber: string,
    status: OrderStatus,
    adminNote?: string
  ) => Promise<void>;
  onOpenInvoice: (order: OrderConfirmation) => void;
  onDeleteOrder: (orderNumber: string) => Promise<void>;
  onToggleReviewApproval: (review: CustomerReview) => Promise<void>;
  onDeleteReview: (reviewId: string) => Promise<void>;
  onCreateCoupon: (coupon: Omit<Coupon, 'createdAtMs'>) => Promise<void>;
  onToggleCoupon: (coupon: Coupon) => Promise<void>;
  onDeleteCoupon: (code: string) => Promise<void>;
}

interface AggregatedCustomer {
  key: string;
  uid?: string;
  name: string;
  photoURL?: string;
  phone?: string;
  address?: string;
  city?: string;
  orderCount: number;
  totalSpent: number;
  lastOrderDate?: string;
  orderNumbers: string[];
  joinedAtMs?: number;
  isRegistered: boolean;
}

const DEFAULT_FORM_IMAGE = '/assets/furnispot/products/dining_set_bar_white.jpg';

function normalizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.startsWith('880')) return digits;
  if (digits.startsWith('0')) return `88${digits}`;
  return digits;
}

function formatDateMs(ms?: number): string {
  if (!ms) return '';
  try {
    return new Date(ms).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function AdminDashboardModal({
  isOpen,
  user,
  isAdmin,
  hasFirestoreProducts,
  hasOldSampleProducts,
  seeding,
  products,
  orders,
  customers,
  reviews,
  coupons,
  onClose,
  onGoogleSignIn,
  onSignOut,
  onSeedCatalog,
  onAddProduct,
  onUpdateProduct,
  onToggleStock,
  onDeleteProduct,
  onUpdateOrderStatus,
  onOpenInvoice,
  onDeleteOrder,
  onToggleReviewApproval,
  onDeleteReview,
  onCreateCoupon,
  onToggleCoupon,
  onDeleteCoupon,
}: AdminDashboardModalProps) {
  const [tab, setTab] = useState<
    'products' | 'orders' | 'customers' | 'reviews' | 'coupons' | 'form'
  >('products');
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);

  // Coupon form state
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'percentage' | 'fixed'>('percentage');
  const [couponValue, setCouponValue] = useState('');
  const [couponMinOrder, setCouponMinOrder] = useState('0');
  const [couponMaxDiscount, setCouponMaxDiscount] = useState('');
  const [couponDesc, setCouponDesc] = useState('');
  const [couponExpires, setCouponExpires] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [savingCoupon, setSavingCoupon] = useState(false);

  // Product list filters & confirmation
  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState<'All' | ProductCategory>('All');
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState<string | null>(null);

  // Add / Edit Product form state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Dining Set');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [stockCount, setStockCount] = useState('');
  const [material, setMaterial] = useState('Seasoned Wood & Powder-Coated Steel');
  const [dimensions, setDimensions] = useState('4/2.5 Feet');
  const [warranty, setWarranty] = useState(UNIVERSAL_WARRANTY_LABEL);
  const [deliveryInfo, setDeliveryInfo] = useState('Home Delivery in Dhaka & Bangladesh');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(DEFAULT_FORM_IMAGE);
  const [onSale, setOnSale] = useState(true);
  const [inStock, setInStock] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Orders filters & expand/delete state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | OrderStatus>('All');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);

  // Customer search
  const [customerSearch, setCustomerSearch] = useState('');

  // Aggregated customer list merging registered /users + live /orders
  const aggregatedCustomers = useMemo<AggregatedCustomer[]>(() => {
    const map = new Map<string, AggregatedCustomer>();

    customers.forEach((profile) => {
      map.set(profile.uid, {
        key: profile.uid,
        uid: profile.uid,
        name: profile.displayName || 'Google User',
        photoURL: profile.photoURL,
        orderCount: 0,
        totalSpent: 0,
        orderNumbers: [],
        joinedAtMs: profile.createdAtMs,
        isRegistered: true,
      });
    });

    orders.forEach((order) => {
      const key =
        order.userId && order.userId.length > 0
          ? order.userId
          : `phone:${order.phone.replace(/[^\d]/g, '') || order.customerName}`;
      const existing = map.get(key);
      if (existing) {
        existing.orderCount += 1;
        existing.totalSpent += order.total;
        existing.orderNumbers.push(order.orderNumber);
        if (!existing.phone && order.phone) existing.phone = order.phone;
        if (!existing.address && order.address) existing.address = order.address;
        if (!existing.city && order.city) existing.city = order.city;
        if (!existing.lastOrderDate && order.placedAt) {
          existing.lastOrderDate = order.placedAt;
        }
        if (existing.name === 'Google User' && order.customerName) {
          existing.name = order.customerName;
        }
      } else {
        map.set(key, {
          key,
          uid: order.userId,
          name: order.customerName || 'Customer',
          phone: order.phone,
          address: order.address,
          city: order.city,
          orderCount: 1,
          totalSpent: order.total,
          lastOrderDate: order.placedAt,
          orderNumbers: [order.orderNumber],
          isRegistered: false,
        });
      }
    });

    return Array.from(map.values()).sort((a, b) => {
      if (b.totalSpent !== a.totalSpent) return b.totalSpent - a.totalSpent;
      return (b.joinedAtMs || 0) - (a.joinedAtMs || 0);
    });
  }, [customers, orders]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productCatFilter !== 'All' && p.category !== productCatFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.dimensionsLabel.toLowerCase().includes(q) ||
        p.warrantyLabel.toLowerCase().includes(q)
      );
    });
  }, [products, productSearch, productCatFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.address.toLowerCase().includes(q) ||
        (o.trxId || '').toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return aggregatedCustomers;
    return aggregatedCustomers.filter((c) => {
      return (
        c.name.toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        (c.address || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q) ||
        (c.uid || '').toLowerCase().includes(q) ||
        c.orderNumbers.some((n) => n.toLowerCase().includes(q))
      );
    });
  }, [aggregatedCustomers, customerSearch]);

  if (!isOpen) return null;

  // Strict Gate: Only verified furnispot913@gmail.com can view Admin Panel
  if (!user || !isAdmin) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Admin login"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md bg-white rounded-2xl border border-[#E6E3DC] p-6 sm:p-7 relative text-center space-y-4"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 w-9 h-9 inline-flex items-center justify-center hover:bg-[#F7F6F3] rounded-md"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="w-12 h-12 rounded-full bg-[#FFF5DF] text-[#B57600] mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-serif text-xl font-bold text-[#1A1A18]">
              {!user ? 'FurniSpot Admin Login' : 'Access Denied'}
            </h2>
            {!user ? (
              <p className="text-xs text-[#62615B] leading-relaxed">
                Sign in with the authorized owner Google account (<strong>{ADMIN_EMAIL}</strong>) to manage products, orders, and customers.
              </p>
            ) : (
              <p className="font-bn text-xs text-[#8A2C2C] bg-[#FDF2F2] border border-[#F3D1D1] rounded-lg p-3 leading-relaxed">
                শুধু অনুমোদিত অ্যাডমিনের ভেরিফায়েড Google অ্যাকাউন্ট (<strong>{ADMIN_EMAIL}</strong>) দিয়ে অ্যাডমিন প্যানেলে লগইন করা যাবে।
                <br />
                <span className="font-sans text-[11px] text-[#62615B] mt-1 block">
                  Signed in as: {user.email}
                </span>
              </p>
            )}
          </div>

          <div className="space-y-2.5 pt-1">
            {!user ? (
              <button
                type="button"
                onClick={onGoogleSignIn}
                className="w-full h-11 bg-[#1C1917] text-white text-sm font-semibold rounded-lg hover:bg-[#E59A00] hover:text-[#1A1A18] transition-colors"
              >
                Sign in with Google
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignOut}
                className="w-full h-11 bg-[#1C1917] text-white text-sm font-semibold rounded-lg hover:bg-[#33322E] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Logout & Switch Account</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const inStockCount = products.filter((p) => p.inStock).length;
  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
  const pendingReviewCount = reviews.filter((r) => !r.approved).length;

  const resetFormForCreate = () => {
    setEditingProduct(null);
    setName('');
    setCategory('Dining Set');
    setPrice('');
    setOriginalPrice('');
    setStockCount('');
    setMaterial('Seasoned Wood & Powder-Coated Steel');
    setDimensions('4/2.5 Feet');
    setWarranty(UNIVERSAL_WARRANTY_LABEL);
    setDeliveryInfo('Home Delivery in Dhaka & Bangladesh');
    setDescription('');
    setImageUrl(DEFAULT_FORM_IMAGE);
    setOnSale(true);
    setInStock(true);
    setFormError(null);
    setTab('form');
  };

  const startEditProduct = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setCategory(product.category);
    setPrice(String(product.price));
    setOriginalPrice(
      product.originalPrice && product.originalPrice > 0
        ? String(product.originalPrice)
        : ''
    );
    setStockCount(
      typeof product.stockCount === 'number' ? String(product.stockCount) : ''
    );
    setMaterial(product.materialSummary);
    setDimensions(product.dimensionsLabel);
    setWarranty(UNIVERSAL_WARRANTY_LABEL);
    setDeliveryInfo(product.deliveryInfo);
    setDescription(product.description);
    setImageUrl(product.image);
    setOnSale(Boolean(product.onSale));
    setInStock(product.inStock);
    setFormError(null);
    setTab('form');
  };

  const handleSubmitCoupon = async (e: FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    const cleanCode = couponCode.trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,32}$/.test(cleanCode)) {
      setCouponError('Coupon code must be 3–32 characters (A–Z, 0–9, _ or -).');
      return;
    }
    const val = Number(couponValue);
    if (!val || val <= 0 || (couponType === 'percentage' && val > 100)) {
      setCouponError(
        couponType === 'percentage'
          ? 'Percentage must be between 1 and 100.'
          : 'Fixed discount must be greater than 0.'
      );
      return;
    }
    setSavingCoupon(true);
    try {
      await onCreateCoupon({
        code: cleanCode,
        type: couponType,
        value: val,
        minOrderAmount: Math.max(0, Number(couponMinOrder || 0)),
        maxDiscount: couponMaxDiscount.trim() ? Number(couponMaxDiscount) : undefined,
        description: couponDesc.trim() || undefined,
        expiresAt: couponExpires.trim() || undefined,
        active: true,
      });
      setCouponCode('');
      setCouponValue('');
      setCouponMinOrder('0');
      setCouponMaxDiscount('');
      setCouponDesc('');
      setCouponExpires('');
    } finally {
      setSavingCoupon(false);
    }
  };

  const handleSubmitForm = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const numericPrice = Number(price);
    const numericOriginal = originalPrice.trim() ? Number(originalPrice) : 0;
    const numericStock =
      stockCount.trim() !== '' ? Math.max(0, Math.floor(Number(stockCount))) : undefined;
    const trimmedImage = imageUrl.trim();

    if (!name.trim() || name.trim().length < 2) {
      setFormError('Product name must be at least 2 characters.');
      return;
    }
    if (!numericPrice || numericPrice <= 0) {
      setFormError('Please enter a valid selling price (BDT).');
      return;
    }
    if (trimmedImage.startsWith('data:')) {
      setFormError(
        'Base64 inline images cannot be saved to Firestore. Please use a preset photo or an HTTPS image URL.'
      );
      return;
    }
    if (!trimmedImage || trimmedImage.length > 500) {
      setFormError('Image path/URL must be between 1 and 500 characters.');
      return;
    }

    const payload: Omit<Product, 'id'> = {
      name: name.trim(),
      category,
      materialSummary: material.trim() || 'Seasoned Wood & Steel',
      dimensionsLabel: dimensions.trim() || 'Standard Size',
      warrantyLabel: UNIVERSAL_WARRANTY_LABEL,
      deliveryInfo: deliveryInfo.trim() || 'Home Delivery in Dhaka & Bangladesh',
      price: numericPrice,
      originalPrice: numericOriginal > 0 ? numericOriginal : 0,
      stockCount: numericStock,
      image: trimmedImage,
      inStock: numericStock === 0 ? false : inStock,
      onSale,
      description:
        description.trim() ||
        'Crafted at our Uttara Dhaka workshop with durable materials and clean modern finishing.',
      careNote: editingProduct?.careNote || 'Wipe with a dry soft cloth. Avoid standing moisture.',
      origin: editingProduct?.origin || 'Uttara Workshop, Dhaka',
      variants:
        editingProduct && editingProduct.variants.length > 0
          ? editingProduct.variants
          : [
              {
                id: 'standard-finish',
                label: 'Standard Finish',
                swatchHex: '#8E603A',
                priceDelta: 0,
              },
            ],
    };

    setSaving(true);
    try {
      if (editingProduct) {
        await onUpdateProduct(editingProduct.id, payload);
      } else {
        await onAddProduct(payload);
      }
      setEditingProduct(null);
      setTab('products');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="FurniSpot Owner Dashboard"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-full sm:h-auto sm:max-h-[92vh] bg-white sm:rounded-2xl border border-[#E6E3DC] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dark Header */}
        <div className="px-5 py-4 bg-[#1C1917] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="font-serif text-lg sm:text-xl font-bold truncate">
              FurniSpot Admin Panel
            </h2>
            <p className="text-[11px] text-amber-400 truncate">
              Owner verified: {user.email}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onSignOut}
              className="px-3 py-1.5 text-[11px] font-semibold bg-white/10 hover:bg-white/20 rounded-md inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Logout</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dashboard"
              className="w-9 h-9 rounded-md hover:bg-white/10 inline-flex items-center justify-center"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 px-4 sm:px-5 py-3.5 bg-[#FAF9F6] border-b border-[#EAE8E2] shrink-0">
          <div className="bg-white border border-[#EAE8E2] rounded-xl p-3">
            <p className="text-[11px] text-[#62615B]">মোট প্রোডাক্ট</p>
            <p className="text-xl font-bold text-[#1A1A18] tabular-nums">{products.length}</p>
            <p className="text-[10px] text-[#169C54] font-semibold">
              {inStockCount} in stock · {products.length - inStockCount} out
            </p>
          </div>
          <div className="bg-white border border-[#EAE8E2] rounded-xl p-3">
            <p className="text-[11px] text-[#62615B]">অর্ডার হিস্ট্রি</p>
            <p className="text-xl font-bold text-[#1A1A18] tabular-nums">{orders.length}</p>
            <p className="text-[10px] text-[#B57600] font-semibold">
              {pendingCount} pending · {deliveredCount} delivered
            </p>
          </div>
          <div className="bg-white border border-[#EAE8E2] rounded-xl p-3">
            <p className="text-[11px] text-[#62615B]">মোট বিক্রি (Revenue)</p>
            <p className="text-xl font-bold text-[#B57600] tabular-nums">
              {formatBDT(totalRevenue)}
            </p>
            <p className="text-[10px] text-[#62615B]">All recorded orders</p>
          </div>
          <div className="bg-white border border-[#EAE8E2] rounded-xl p-3">
            <p className="text-[11px] text-[#62615B]">মোট কাস্টমার</p>
            <p className="text-xl font-bold text-[#1A1A18] tabular-nums">
              {aggregatedCustomers.length}
            </p>
            <p className="text-[10px] text-[#62615B]">
              {customers.length} Google accounts
            </p>
          </div>
        </div>

        {/* One-click sync banner when Firestore is empty OR still holds old sample products */}
        {(!hasFirestoreProducts || hasOldSampleProducts) && (
          <div className="px-4 sm:px-5 py-3 bg-[#FFF8E8] border-b border-[#F2E0B2] flex flex-wrap items-center justify-between gap-3 shrink-0">
            <p className="text-xs text-[#6B4A10]">
              {hasOldSampleProducts
                ? 'Old sample products detected in Firestore. Click to remove the old ones and sync your 8 new FurniSpot products.'
                : 'Your live Firestore catalog is empty. Sync your 8 new FurniSpot products so you can edit or delete them anytime.'}
            </p>
            <button
              type="button"
              disabled={seeding}
              onClick={onSeedCatalog}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#1C1917] text-white rounded-lg hover:bg-[#E59A00] hover:text-[#1A1A18] disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {seeding
                  ? 'Syncing...'
                  : hasOldSampleProducts
                    ? 'Replace with 8 New Products'
                    : 'Sync 8 New Products'}
              </span>
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-[#EAE8E2] flex items-center gap-2 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tab === 'products'
                ? 'bg-[#1C1917] text-white'
                : 'bg-[#F2F0EB] text-[#52514C] hover:text-[#1A1A18]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Products ({products.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tab === 'orders'
                ? 'bg-[#1C1917] text-white'
                : 'bg-[#F2F0EB] text-[#52514C] hover:text-[#1A1A18]'
            }`}
          >
            <Package className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Order History ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('customers')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tab === 'customers'
                ? 'bg-[#1C1917] text-white'
                : 'bg-[#F2F0EB] text-[#52514C] hover:text-[#1A1A18]'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Customers ({aggregatedCustomers.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('reviews')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tab === 'reviews'
                ? 'bg-[#1C1917] text-white'
                : 'bg-[#F2F0EB] text-[#52514C] hover:text-[#1A1A18]'
            }`}
          >
            <Star className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Reviews ({reviews.length}
              {pendingReviewCount > 0 ? ` · ${pendingReviewCount} pending` : ''})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('coupons')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tab === 'coupons'
                ? 'bg-[#1C1917] text-white'
                : 'bg-[#F2F0EB] text-[#52514C] hover:text-[#1A1A18]'
            }`}
          >
            <Tag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Coupons ({coupons.length})</span>
          </button>
          <button
            type="button"
            onClick={resetFormForCreate}
            className={`inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tab === 'form'
                ? 'bg-[#E59A00] text-[#1A1A18]'
                : 'bg-[#FFF3D6] text-[#8A5006] hover:bg-[#FFE7B0]'
            }`}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{editingProduct && tab === 'form' ? 'Edit Product' : 'Add Product'}</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* === PRODUCTS TAB === */}
          {tab === 'products' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[200px]">
                  <div className="relative flex-1 sm:max-w-xs">
                    <Search
                      className="w-3.5 h-3.5 text-[#62615B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Search products..."
                      className="w-full h-9 pl-8 pr-3 text-xs border border-[#DCD9D0] rounded-lg"
                    />
                  </div>
                  <select
                    value={productCatFilter}
                    onChange={(e) =>
                      setProductCatFilter(e.target.value as 'All' | ProductCategory)
                    }
                    className="h-9 px-2.5 text-xs border border-[#DCD9D0] rounded-lg bg-white"
                  >
                    <option value="All">All Categories</option>
                    {SHOWCASE_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  disabled={seeding}
                  onClick={onSeedCatalog}
                  className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold border border-[#DCD9D0] bg-[#FAF9F6] hover:bg-[#EDEAE2] rounded-lg disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${seeding ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>{seeding ? 'Syncing...' : 'Sync 8 Catalog Items'}</span>
                </button>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="py-12 text-center border border-[#EAE8E2] rounded-xl bg-[#FAF9F6]">
                  <p className="text-sm font-medium text-[#1A1A18]">No matching products</p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-[#EAE8E2] rounded-xl">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead className="bg-[#FAF9F6]">
                      <tr className="border-b border-[#EAE8E2] text-[#62615B] text-[11px] uppercase">
                        <th className="py-2.5 pl-3 pr-3 font-semibold">Product</th>
                        <th className="py-2.5 px-3 font-semibold">Size & Warranty</th>
                        <th className="py-2.5 px-3 font-semibold">Price</th>
                        <th className="py-2.5 px-3 font-semibold">Stock</th>
                        <th className="py-2.5 pl-3 pr-3 text-right font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EFEA]">
                      {filteredProducts.map((p) => {
                        const isConfirming = confirmDeleteProdId === p.id;
                        return (
                          <tr key={p.id} className="hover:bg-[#FAF9F6]/60">
                            <td className="py-3 pl-3 pr-3">
                              <div className="flex items-center gap-2.5 min-w-[180px]">
                                <img
                                  src={p.image}
                                  alt={p.name}
                                  className="w-11 h-11 rounded-lg object-cover bg-[#F2F0EB] shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="font-semibold text-[#1A1A18] truncate">
                                    {p.name}
                                  </p>
                                  <p className="text-[11px] text-[#B57600] font-medium">
                                    {p.category}
                                    {p.onSale ? ' · SALE' : ''}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-xs text-[#62615B] whitespace-nowrap">
                              <p>{p.dimensionsLabel}</p>
                              <p className="text-[10px] text-[#8A5006]">{UNIVERSAL_WARRANTY_LABEL}</p>
                            </td>
                            <td className="py-3 px-3 tabular-nums whitespace-nowrap">
                              <p className="font-bold text-[#1A1A18]">{formatBDT(p.price)}</p>
                              {p.originalPrice && p.originalPrice > p.price && (
                                <p className="text-[10px] text-[#8A8982] line-through">
                                  {formatBDT(p.originalPrice)}
                                </p>
                              )}
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="flex flex-col items-start gap-0.5">
                                <button
                                  type="button"
                                  disabled={!hasFirestoreProducts}
                                  onClick={() => onToggleStock(p)}
                                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                                    p.inStock
                                      ? 'bg-[#E9F7EF] text-[#169C54]'
                                      : 'bg-[#FDECEC] text-[#B91C1C]'
                                  }`}
                                >
                                  {p.inStock ? 'In Stock' : 'Out of Stock'}
                                </button>
                                {typeof p.stockCount === 'number' && (
                                  <span className="text-[10px] text-[#62615B] tabular-nums pl-1">
                                    Qty: {p.stockCount}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 pl-3 pr-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={!hasFirestoreProducts}
                                  onClick={() => startEditProduct(p)}
                                  aria-label={`Edit ${p.name}`}
                                  title="Edit Product"
                                  className="p-1.5 rounded-md text-[#52514C] hover:bg-[#EDEAE2] hover:text-[#1A1A18] disabled:opacity-40 transition-colors"
                                >
                                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                {isConfirming ? (
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await onDeleteProduct(p.id);
                                        setConfirmDeleteProdId(null);
                                      }}
                                      className="px-2 py-1 text-[10px] font-bold bg-[#B91C1C] text-white rounded"
                                    >
                                      Confirm
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteProdId(null)}
                                      className="p-1 text-[#62615B] hover:text-[#1A1A18]"
                                      aria-label="Cancel delete"
                                    >
                                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={!hasFirestoreProducts}
                                    onClick={() => setConfirmDeleteProdId(p.id)}
                                    aria-label={`Delete ${p.name}`}
                                    title="Delete Product"
                                    className="p-1.5 rounded-md text-[#7A7870] hover:bg-[#FDECEC] hover:text-[#B91C1C] disabled:opacity-40 transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* === ORDERS TAB (ORDER HISTORY) === */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderStatusFilter(status)}
                      className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg transition-colors ${
                        orderStatusFilter === status
                          ? 'bg-[#1C1917] text-white'
                          : 'bg-[#F2F0EB] text-[#52514C] hover:text-[#1A1A18]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <div className="relative flex-1 sm:max-w-xs min-w-[200px]">
                  <Search
                    className="w-3.5 h-3.5 text-[#62615B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Order #, name, phone, TrxID..."
                    className="w-full h-9 pl-8 pr-3 text-xs border border-[#DCD9D0] rounded-lg"
                  />
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="py-12 text-center border border-[#EAE8E2] rounded-xl bg-[#FAF9F6]">
                  <Package className="w-8 h-8 text-[#9B9991] mx-auto mb-2" aria-hidden="true" />
                  <p className="text-sm font-medium text-[#1A1A18]">No orders found</p>
                  <p className="text-xs text-[#62615B] mt-1">
                    Orders placed by customers will appear here in real time.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredOrders.map((order) => {
                    const isExpanded = expandedOrder === order.orderNumber;
                    const waDigits = normalizePhoneForWhatsApp(order.phone);
                    const isConfirmingDel = confirmDeleteOrderId === order.orderNumber;
                    const noteValue =
                      noteDrafts[order.orderNumber] !== undefined
                        ? noteDrafts[order.orderNumber]
                        : order.adminNote || '';
                    const statusBadgeClass =
                      order.status === 'Delivered'
                        ? 'bg-[#E9F7EF] text-[#169C54]'
                        : order.status === 'Shipped'
                          ? 'bg-[#F3EFFE] text-[#6D28D9]'
                          : order.status === 'Confirmed'
                            ? 'bg-[#EBF3FF] text-[#1D4ED8]'
                            : order.status === 'Cancelled'
                              ? 'bg-[#FDECEC] text-[#B91C1C]'
                              : 'bg-[#FFF5DF] text-[#B57600]';

                    return (
                      <div
                        key={order.orderNumber}
                        className="border border-[#EAE8E2] rounded-xl overflow-hidden bg-white"
                      >
                        <div className="p-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-[#1A1A18]">
                                #{order.orderNumber}
                              </span>
                              <span
                                className={`px-2 py-0.5 text-[10px] font-bold rounded ${statusBadgeClass}`}
                              >
                                {order.status}
                              </span>
                              <span className="text-[11px] text-[#8A8982]">
                                {order.placedAt}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[#1A1A18] mt-1">
                              {order.customerName} ·{' '}
                              <span className="text-[#62615B] font-normal tabular-nums">
                                {order.phone}
                              </span>
                            </p>
                            <p className="text-[11px] text-[#62615B] truncate">
                              {order.address}, {order.city}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <div className="text-right mr-1">
                              <p className="text-sm font-extrabold text-[#1A1A18] tabular-nums">
                                {formatBDT(order.total)}
                              </p>
                              <p className="text-[10px] font-semibold uppercase text-[#B57600]">
                                {order.paymentMethod}
                                {order.trxId ? ` · ${order.trxId}` : ''}
                                {order.couponCode ? ` · ${order.couponCode}` : ''}
                              </p>
                            </div>

                            <select
                              value={order.status}
                              onChange={(e) =>
                                onUpdateOrderStatus(
                                  order.orderNumber,
                                  e.target.value as OrderStatus,
                                  order.adminNote
                                )
                              }
                              aria-label={`Order status for ${order.orderNumber}`}
                              className="h-8 px-2 text-xs font-semibold rounded-md border border-[#DCD9D0] bg-white"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedOrder(isExpanded ? null : order.orderNumber)
                              }
                              className="h-8 px-2.5 text-xs font-semibold bg-[#F2F0EB] hover:bg-[#E6E3DC] rounded-md inline-flex items-center gap-1"
                            >
                              <span>{isExpanded ? 'Hide' : 'Details'}</span>
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="px-4 pb-4 pt-3 border-t border-[#F0EFEA] bg-[#FAF9F6] space-y-3">
                            {/* Items breakdown */}
                            <div className="space-y-2">
                              <p className="text-[11px] font-bold uppercase tracking-wide text-[#62615B]">
                                Ordered Items
                              </p>
                              {order.items.map((item) => (
                                <div
                                  key={item.key}
                                  className="flex items-center justify-between gap-3 bg-white border border-[#EAE8E2] rounded-lg p-2.5 text-xs"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      className="w-10 h-10 rounded-md object-cover bg-[#F2F0EB] shrink-0"
                                    />
                                    <div className="min-w-0">
                                      <p className="font-semibold text-[#1A1A18] truncate">
                                        {item.name}
                                      </p>
                                      <p className="text-[11px] text-[#62615B] truncate">
                                        {item.variantLabel} · {item.quantity} ×{' '}
                                        {formatBDT(item.unitPrice)}
                                      </p>
                                    </div>
                                  </div>
                                  <p className="font-bold text-[#1A1A18] tabular-nums shrink-0">
                                    {formatBDT(item.unitPrice * item.quantity)}
                                  </p>
                                </div>
                              ))}
                            </div>

                            {/* Totals & Contact actions */}
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-2 border-t border-[#EAE8E2]">
                              <div className="text-xs text-[#52514C] space-y-1">
                                <p>
                                  Subtotal:{' '}
                                  <strong className="tabular-nums text-[#1A1A18]">
                                    {formatBDT(order.subtotal)}
                                  </strong>{' '}
                                  · Delivery:{' '}
                                  <strong className="tabular-nums text-[#1A1A18]">
                                    {order.deliveryFee === 0
                                      ? 'FREE'
                                      : formatBDT(order.deliveryFee)}
                                  </strong>
                                </p>
                                <p className="inline-flex items-start gap-1">
                                  <MapPin
                                    className="w-3.5 h-3.5 text-[#B57600] mt-0.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {order.address}, {order.city}
                                    {order.district && !order.city.includes(order.district)
                                      ? ` (${order.district})`
                                      : ''}
                                  </span>
                                </p>
                                {order.whatsappNumber && order.whatsappNumber !== order.phone && (
                                  <p className="text-[11px] text-[#169C54] tabular-nums">
                                    WhatsApp: {order.whatsappNumber}
                                  </p>
                                )}
                              </div>

                              {/* Customer Status Update Note */}
                              <div className="w-full pt-2 flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  value={noteValue}
                                  onChange={(e) =>
                                    setNoteDrafts((prev) => ({
                                      ...prev,
                                      [order.orderNumber]: e.target.value,
                                    }))
                                  }
                                  placeholder="Optional customer notification note (e.g. Delivery rider phone / ETA)"
                                  className="flex-1 h-9 px-3 text-xs border border-[#DCD9D0] rounded-md bg-white"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateOrderStatus(
                                      order.orderNumber,
                                      order.status,
                                      noteValue.trim()
                                    )
                                  }
                                  className="h-9 px-3 text-xs font-semibold bg-[#1C1917] text-white rounded-md hover:bg-[#967447] transition-colors whitespace-nowrap"
                                >
                                  Send Note Update
                                </button>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => onOpenInvoice(order)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold bg-[#FAF8F4] border border-[#DCD9D0] rounded-md hover:border-[#1A1A18]"
                                >
                                  <FileText className="w-3.5 h-3.5 text-[#967447]" aria-hidden="true" />
                                  <span>Invoice</span>
                                </button>
                                <a
                                  href={`tel:${order.phone}`}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold bg-white border border-[#DCD9D0] rounded-md hover:border-[#1A1A18]"
                                >
                                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Call</span>
                                </a>
                                {waDigits && (
                                  <a
                                    href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                                      `Assalamu Alaikum ${order.customerName}, regarding your FurniSpot Order #${order.orderNumber} (${formatBDT(order.total)}). Status: ${order.status}.`
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold bg-[#E9F7EF] text-[#169C54] rounded-md hover:bg-[#D5F0E0]"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>WhatsApp</span>
                                  </a>
                                )}
                                {isConfirmingDel ? (
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await onDeleteOrder(order.orderNumber);
                                        setConfirmDeleteOrderId(null);
                                        setExpandedOrder(null);
                                      }}
                                      className="px-2.5 py-1.5 text-[11px] font-bold bg-[#B91C1C] text-white rounded-md"
                                    >
                                      Confirm Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteOrderId(null)}
                                      className="px-2 py-1.5 text-[11px] text-[#62615B]"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteOrderId(order.orderNumber)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold text-[#B91C1C] bg-[#FDECEC] hover:bg-[#FAD6D6] rounded-md"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Delete</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* === CUSTOMERS TAB (CUSTOMER DETAILS) === */}
          {tab === 'customers' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <p className="text-xs text-[#62615B]">
                  All registered Google accounts and customers who have placed orders.
                </p>
                <div className="relative flex-1 sm:max-w-xs min-w-[200px]">
                  <Search
                    className="w-3.5 h-3.5 text-[#62615B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search name, phone, city, order #..."
                    className="w-full h-9 pl-8 pr-3 text-xs border border-[#DCD9D0] rounded-lg"
                  />
                </div>
              </div>

              {filteredCustomers.length === 0 ? (
                <div className="py-12 text-center border border-[#EAE8E2] rounded-xl bg-[#FAF9F6]">
                  <Users className="w-8 h-8 text-[#9B9991] mx-auto mb-2" aria-hidden="true" />
                  <p className="text-sm font-medium text-[#1A1A18]">No customers yet</p>
                  <p className="text-xs text-[#62615B] mt-1">
                    Customers who sign in with Google or place an order will appear here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredCustomers.map((c) => {
                    const waDigits = c.phone ? normalizePhoneForWhatsApp(c.phone) : '';
                    return (
                      <div
                        key={c.key}
                        className="border border-[#EAE8E2] rounded-xl p-4 bg-white space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            {c.photoURL ? (
                              <img
                                src={c.photoURL}
                                alt={c.name}
                                className="w-10 h-10 rounded-full object-cover bg-[#F2F0EB] shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-[#FFF5DF] text-[#B57600] font-bold text-sm flex items-center justify-center shrink-0">
                                {(c.name || 'C').charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[#1A1A18] truncate">
                                {c.name}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                {c.isRegistered && (
                                  <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-[#EBF3FF] text-[#1D4ED8] rounded">
                                    Google Account
                                  </span>
                                )}
                                {c.orderCount > 0 && (
                                  <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-[#E9F7EF] text-[#169C54] rounded">
                                    {c.orderCount}{' '}
                                    {c.orderCount === 1 ? 'Order' : 'Orders'}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="text-sm font-extrabold text-[#B57600] tabular-nums">
                              {formatBDT(c.totalSpent)}
                            </p>
                            <p className="text-[10px] text-[#8A8982]">Total Spent</p>
                          </div>
                        </div>

                        <div className="text-xs text-[#52514C] space-y-1 border-t border-[#F0EFEA] pt-2.5">
                          {c.phone && (
                            <p className="tabular-nums">
                              <strong className="text-[#1A1A18]">Phone:</strong> {c.phone}
                            </p>
                          )}
                          {(c.address || c.city) && (
                            <p>
                              <strong className="text-[#1A1A18]">Address:</strong>{' '}
                              {[c.address, c.city].filter(Boolean).join(', ')}
                            </p>
                          )}
                          {c.lastOrderDate && (
                            <p>
                              <strong className="text-[#1A1A18]">Last Order:</strong>{' '}
                              {c.lastOrderDate}
                            </p>
                          )}
                          {c.joinedAtMs && (
                            <p>
                              <strong className="text-[#1A1A18]">Joined:</strong>{' '}
                              {formatDateMs(c.joinedAtMs)}
                            </p>
                          )}
                          {c.orderNumbers.length > 0 && (
                            <p className="text-[11px] text-[#62615B]">
                              <strong className="text-[#1A1A18]">Orders:</strong>{' '}
                              {c.orderNumbers.map((num) => `#${num}`).join(', ')}
                            </p>
                          )}
                        </div>

                        {c.phone && (
                          <div className="flex items-center gap-2 pt-1">
                            <a
                              href={`tel:${c.phone}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold bg-[#FAF9F6] border border-[#DCD9D0] rounded-md hover:border-[#1A1A18]"
                            >
                              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Call</span>
                            </a>
                            {waDigits && (
                              <a
                                href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                                  `Assalamu Alaikum ${c.name}, greetings from FurniSpot!`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold bg-[#E9F7EF] text-[#169C54] rounded-md hover:bg-[#D5F0E0]"
                              >
                                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>WhatsApp</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* === REVIEWS MODERATION TAB === */}
          {tab === 'reviews' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#1A1A18]">
                  Customer Reviews Moderation
                </h3>
                <p className="text-xs text-[#62615B]">
                  New buyer reviews stay hidden until you approve them. Only genuine submitted reviews appear here.
                </p>
              </div>

              {reviews.length === 0 ? (
                <div className="py-12 text-center border border-[#EAE8E2] rounded-xl bg-[#FAF9F6]">
                  <Star className="w-8 h-8 text-[#9B9991] mx-auto mb-2" aria-hidden="true" />
                  <p className="text-sm font-medium text-[#1A1A18]">No submitted reviews yet</p>
                  <p className="text-xs text-[#62615B] mt-1">
                    Verified buyer reviews submitted on the storefront will appear here for approval.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reviews.map((review) => {
                    const isConfirming = confirmDeleteReviewId === review.id;
                    return (
                      <div
                        key={review.id}
                        className="border border-[#EAE8E2] rounded-xl p-4 bg-white space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-bold text-[#1A1A18]">
                                {review.authorName}
                              </p>
                              <span
                                className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                                  review.approved
                                    ? 'bg-[#E9F7EF] text-[#169C54]'
                                    : 'bg-[#FFF5DF] text-[#B57600]'
                                }`}
                              >
                                {review.approved ? 'Published' : 'Pending Approval'}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#62615B] mt-0.5">
                              {review.rating}/5 ★
                              {review.productName ? ` · ${review.productName}` : ''}
                              {review.orderRef ? ` · Order #${review.orderRef}` : ''}
                              {review.createdAtMs ? ` · ${formatDateMs(review.createdAtMs)}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onToggleReviewApproval(review)}
                              className={`h-8 px-3 text-[11px] font-semibold rounded-md transition-colors ${
                                review.approved
                                  ? 'bg-[#F2F0EB] text-[#52514C] hover:bg-[#E6E3DC]'
                                  : 'bg-[#169C54] text-white hover:bg-[#128045]'
                              }`}
                            >
                              {review.approved ? 'Hide' : 'Approve & Publish'}
                            </button>

                            {isConfirming ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await onDeleteReview(review.id);
                                    setConfirmDeleteReviewId(null);
                                  }}
                                  className="h-8 px-2.5 text-[11px] font-bold bg-[#B91C1C] text-white rounded-md"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteReviewId(null)}
                                  className="h-8 px-2 text-[11px] text-[#62615B]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteReviewId(review.id)}
                                aria-label={`Delete review by ${review.authorName}`}
                                className="h-8 w-8 rounded-md inline-flex items-center justify-center text-[#7A7870] hover:bg-[#FDECEC] hover:text-[#B91C1C]"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-[#4F4A43] leading-relaxed bg-[#FAF9F6] border border-[#F0EFEA] rounded-lg p-3">
                          {review.comment}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* === COUPONS TAB === */}
          {tab === 'coupons' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#1A1A18]">
                  Discount Coupons Management
                </h3>
                <p className="text-xs text-[#62615B]">
                  Create real promo codes stored securely in Firestore. Customers can only apply active codes you create here.
                </p>
              </div>

              <form
                onSubmit={handleSubmitCoupon}
                className="p-4 sm:p-5 bg-[#FAF9F6] border border-[#EAE8E2] rounded-xl space-y-3.5"
              >
                <p className="text-xs font-bold text-[#1A1A18]">Create New Coupon</p>
                {couponError && (
                  <p className="text-xs text-[#8A2C2C] bg-[#FDF2F2] border border-[#F3D1D1] rounded-md p-2.5">
                    {couponError}
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#52514C] mb-1">
                      Coupon Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="e.g. SAVE500"
                      className="w-full h-9 px-3 text-xs uppercase border border-[#DCD9D0] rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#52514C] mb-1">
                      Discount Type
                    </label>
                    <select
                      value={couponType}
                      onChange={(e) =>
                        setCouponType(e.target.value as 'percentage' | 'fixed')
                      }
                      className="w-full h-9 px-2.5 text-xs border border-[#DCD9D0] rounded-lg bg-white"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (BDT)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#52514C] mb-1">
                      Value *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={couponValue}
                      onChange={(e) => setCouponValue(e.target.value)}
                      placeholder={couponType === 'percentage' ? '10' : '500'}
                      className="w-full h-9 px-3 text-xs border border-[#DCD9D0] rounded-lg bg-white tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#52514C] mb-1">
                      Min Order (BDT)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={couponMinOrder}
                      onChange={(e) => setCouponMinOrder(e.target.value)}
                      className="w-full h-9 px-3 text-xs border border-[#DCD9D0] rounded-lg bg-white tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#52514C] mb-1">
                      Max Discount (Optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={couponMaxDiscount}
                      onChange={(e) => setCouponMaxDiscount(e.target.value)}
                      placeholder="Unlimited"
                      className="w-full h-9 px-3 text-xs border border-[#DCD9D0] rounded-lg bg-white tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#52514C] mb-1">
                      Expires On (Optional)
                    </label>
                    <input
                      type="date"
                      value={couponExpires}
                      onChange={(e) => setCouponExpires(e.target.value)}
                      className="w-full h-9 px-3 text-xs border border-[#DCD9D0] rounded-lg bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={couponDesc}
                    onChange={(e) => setCouponDesc(e.target.value)}
                    placeholder="Internal note / description (optional)"
                    className="flex-1 h-9 px-3 text-xs border border-[#DCD9D0] rounded-lg bg-white"
                  />
                  <button
                    type="submit"
                    disabled={savingCoupon}
                    className="h-9 px-5 bg-[#1C1917] text-white text-xs font-semibold rounded-lg hover:bg-[#E59A00] hover:text-[#1A1A18] disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    {savingCoupon ? 'Creating...' : 'Create Coupon'}
                  </button>
                </div>
              </form>

              {coupons.length === 0 ? (
                <div className="py-10 text-center border border-[#EAE8E2] rounded-xl bg-white">
                  <Tag className="w-7 h-7 text-[#9B9991] mx-auto mb-2" aria-hidden="true" />
                  <p className="text-sm font-medium text-[#1A1A18]">No coupons created yet</p>
                  <p className="text-xs text-[#62615B] mt-1">
                    No discounts will be accepted at checkout until you create an active coupon.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {coupons.map((c) => (
                    <div
                      key={c.code}
                      className="border border-[#EAE8E2] rounded-xl p-4 bg-white flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#1A1A18]">
                            {c.code}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                              c.active
                                ? 'bg-[#E9F7EF] text-[#169C54]'
                                : 'bg-[#F2F0EB] text-[#62615B]'
                            }`}
                          >
                            {c.active ? 'Active' : 'Paused'}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#B57600]">
                          {c.type === 'percentage'
                            ? `${c.value}% off`
                            : `${formatBDT(c.value)} off`}
                          {c.maxDiscount ? ` (max ${formatBDT(c.maxDiscount)})` : ''}
                        </p>
                        <p className="text-[11px] text-[#62615B]">
                          Min order: {formatBDT(c.minOrderAmount)}
                          {c.expiresAt ? ` · Expires ${c.expiresAt}` : ''}
                        </p>
                        {c.description && (
                          <p className="text-[11px] text-[#8A8982]">{c.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleCoupon(c)}
                          className="h-8 px-2.5 text-[11px] font-semibold bg-[#F2F0EB] hover:bg-[#E6E3DC] rounded-md"
                        >
                          {c.active ? 'Pause' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCoupon(c.code)}
                          aria-label={`Delete coupon ${c.code}`}
                          className="h-8 w-8 rounded-md inline-flex items-center justify-center text-[#7A7870] hover:bg-[#FDECEC] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* === ADD / EDIT PRODUCT FORM === */}
          {tab === 'form' && (
            <form onSubmit={handleSubmitForm} className="max-w-2xl space-y-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EAE8E2]">
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#1A1A18]">
                    {editingProduct
                      ? `Edit Product: ${editingProduct.name}`
                      : 'Add New Product'}
                  </h3>
                  <p className="text-xs text-[#62615B]">
                    Changes sync live to your FurniSpot storefront in Firestore.
                  </p>
                </div>
                {editingProduct && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setTab('products');
                    }}
                    className="px-3 py-1.5 text-xs font-semibold border border-[#DCD9D0] rounded-lg hover:bg-[#F2F0EB]"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {formError && (
                <div className="p-3 text-xs text-[#8A2C2C] bg-[#FDF2F2] border border-[#F3D1D1] rounded-lg">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#1A1A18] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. 4 Chair Dining Table"
                    className="w-full h-10 px-3 text-sm border border-[#DCD9D0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A1A18] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="w-full h-10 px-3 text-sm border border-[#DCD9D0] rounded-lg bg-white"
                  >
                    {SHOWCASE_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1A1A18] mb-1">
                    Sale Price (BDT) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="13999"
                    className="w-full h-10 px-3 text-sm border border-[#DCD9D0] rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A1A18] mb-1">
                    Original Price
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="16500"
                    className="w-full h-10 px-3 text-sm border border-[#DCD9D0] rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A1A18] mb-1">
                    Size / Dimensions
                  </label>
                  <input
                    type="text"
                    value={dimensions}
                    onChange={(e) => setDimensions(e.target.value)}
                    placeholder="4/2.5 Feet"
                    className="w-full h-10 px-3 text-sm border border-[#DCD9D0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A1A18] mb-1">
                    Warranty (Universal)
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={warranty}
                    className="w-full h-10 px-3 text-xs border border-[#DCD9D0] rounded-lg bg-[#FAF8F4] text-[#686259]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#1A1A18] mb-1">
                    Materials
                  </label>
                  <input
                    type="text"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    className="w-full h-10 px-3 text-sm border border-[#DCD9D0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A1A18] mb-1">
                    Delivery Info
                  </label>
                  <input
                    type="text"
                    value={deliveryInfo}
                    onChange={(e) => setDeliveryInfo(e.target.value)}
                    className="w-full h-10 px-3 text-sm border border-[#DCD9D0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A1A18] mb-1">
                    Stock Count (Real Qty)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={stockCount}
                    onChange={(e) => setStockCount(e.target.value)}
                    placeholder="Optional (leave blank)"
                    className="w-full h-10 px-3 text-sm border border-[#DCD9D0] rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 py-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1A18] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onSale}
                    onChange={(e) => setOnSale(e.target.checked)}
                    className="w-4 h-4 accent-[#E59A00]"
                  />
                  <span>Show SALE badge</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1A18] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => setInStock(e.target.checked)}
                    className="w-4 h-4 accent-[#169C54]"
                  />
                  <span>In Stock & Ready to Order</span>
                </label>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#1A1A18]">
                  Product Photo URL or Pick Preset *
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={imageUrl || DEFAULT_FORM_IMAGE}
                    alt="Preview"
                    className="w-16 h-16 rounded-xl object-cover border border-[#E6E3DC] bg-[#F2F0EB] shrink-0"
                  />
                  <div className="flex-1 space-y-1">
                    <input
                      type="text"
                      required
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://... or /assets/furnispot/products/..."
                      className="w-full h-10 px-3 text-xs border border-[#DCD9D0] rounded-lg"
                    />
                    <p className="text-[10px] text-[#62615B]">
                      Paste an image URL (max 500 chars) or pick one of the uploaded photos below.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-1">
                  {PRODUCT_IMAGE_PRESETS.map((preset) => {
                    const selected = imageUrl === preset.url;
                    return (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setImageUrl(preset.url)}
                        title={preset.label}
                        className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                          selected
                            ? 'border-[#E59A00] ring-2 ring-[#E59A00]/30'
                            : 'border-[#E6E3DC] hover:border-[#9B9991]'
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="w-full h-full object-cover"
                        />
                        {selected && (
                          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#E59A00] text-[#1A1A18] flex items-center justify-center">
                            <Check className="w-2.5 h-2.5" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A18] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write product details..."
                  className="w-full px-3 py-2 text-sm border border-[#DCD9D0] rounded-lg resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 px-6 bg-[#1C1917] text-white text-sm font-semibold rounded-lg hover:bg-[#E59A00] hover:text-[#1A1A18] disabled:opacity-50 transition-colors"
                >
                  {saving
                    ? 'Saving...'
                    : editingProduct
                      ? 'Save Changes'
                      : 'Add Product to Store'}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('products')}
                  className="h-10 px-4 text-xs font-semibold text-[#62615B] hover:text-[#1A1A18]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
