export type ProductCategory = 'Bookshelf' | 'Chair' | 'Dining Set' | 'Almira';

export type FilterCategory = 'All' | ProductCategory | 'Saved';

export type SortOption = 'featured' | 'newest' | 'popularity' | 'price-asc' | 'price-desc';

export type PolicyKey = 'warranty' | 'return-refund' | 'privacy' | 'terms';

export type PaymentMethod = 'cod' | 'bkash' | 'nagad';

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface ProductVariant {
  id: string;
  label: string;
  swatchHex: string;
  priceDelta: number;
  imageUrl?: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  materialSummary: string;
  dimensionsLabel: string;
  warrantyLabel: string;
  deliveryInfo: string;
  price: number;
  originalPrice?: number;
  stockCount?: number;
  image: string;
  galleryImages?: string[];
  inStock: boolean;
  onSale?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  description: string;
  careNote: string;
  origin: string;
  variants: ProductVariant[];
}

export interface Coupon {
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  maxDiscount?: number;
  description?: string;
  expiresAt?: string;
  active: boolean;
  createdAtMs?: number;
}

export interface CartItem {
  key: string;
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  image: string;
  quantity: number;
}

export interface OrderConfirmation {
  orderNumber: string;
  userId?: string;
  customerName: string;
  phone: string;
  whatsappNumber?: string;
  address: string;
  district?: string;
  area?: string;
  city: string;
  paymentMethod: PaymentMethod;
  trxId?: string;
  couponCode?: string;
  discountAmount?: number;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  adminNote?: string;
  placedAt: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface CustomerReview {
  id: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  productId?: string;
  productName?: string;
  orderRef?: string;
  approved: boolean;
  createdAtMs?: number;
}

export interface CustomerProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface CategoryCardItem {
  id: ProductCategory;
  label: string;
  image: string;
  subtitleBn: string;
}

export interface InspirationArticle {
  id: string;
  categoryBn: string;
  readTimeBn: string;
  titleBn: string;
  excerptBn: string;
  image: string;
  paragraphsBn: string[];
  tipsBn: string[];
  relatedProductIds: string[];
}
