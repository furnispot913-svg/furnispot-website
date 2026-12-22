import type { CategoryCardItem, Product } from '../types/store';

export const BRAND_LOGO = '/assets/aistudio/A824CB74-0D8F-4E9A-9360-5652A3B48C6B_b7ac350e.png';
export const WHATSAPP_NUMBER = '8801619104319';
export const WHATSAPP_DISPLAY = '01619104319';
export const WHATSAPP_INTL = '+880 1619-104319';
export const BKASH_NUMBER = '01811678449';
export const NAGAD_NUMBER = '01864876134';
export const STORE_EMAIL = 'furnispot913@gmail.com';
export const SHOWROOM_ADDRESS =
  'Akij School (2 No Gate), Dhorongar Tag Bazar, Turag, Uttara Dhaka';

export const FREE_DELIVERY_THRESHOLD = 50000;
export const STANDARD_DELIVERY_FEE = 1500;
export const UNIVERSAL_WARRANTY_LABEL = '২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি';

export const LUXURY_HERO_IMAGE = '/src/assets/images/furnispot_luxury_hero_1797894876235.jpg';
export const EXCLUSIVE_OFFER_IMAGE = '/src/assets/images/furnispot_exclusive_offer_1797894874574.jpg';

export interface GalleryItem {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  location: string;
  productId: string;
}

export const DELIVERY_GALLERY: GalleryItem[] = [
  {
    id: 'gal-dining-white',
    image: '/src/assets/images/furnispot_home_delivery_one_1797894876541.jpg',
    title: '4 Chair Dining Table',
    subtitle: 'Teak-Finish Top · White Powder-Coated Frame',
    location: 'Modern Apartment Dining Room',
    productId: 'dining-4chair-white-wood',
  },
  {
    id: 'gal-study-oak',
    image: '/src/assets/images/furnispot_home_delivery_two_1797894876223.jpg',
    title: 'Reading Table',
    subtitle: 'Natural Oak Surface · Matte Black Steel Frame',
    location: 'Minimalist Home Study Nook',
    productId: 'reading-table-black',
  },
  {
    id: 'gal-dining-six',
    image: '/src/assets/images/furnispot_home_delivery_three_1797894876645.jpg',
    title: '6 Chair Dining Table',
    subtitle: 'White Marble Top · Warm Natural Wood Legs',
    location: 'Family Dining Space',
    productId: 'dining-6chair-white-marble',
  },
  {
    id: 'gal-tea-round',
    image: '/src/assets/images/furnispot_home_delivery_four_1797894876382.jpg',
    title: '2 Chair Tea Table',
    subtitle: 'Gloss White Round Top · Pedestal Base',
    location: 'Sunlit Balcony Tea Corner',
    productId: 'tea-table-2chair-round',
  },
];

// Preserved secondary images mapped by product id so even Firestore records get rich multi-photo PDPs
export const PRODUCT_EXTRA_GALLERY: Record<string, string[]> = {
  'dining-set-bar-white': [
    '/src/assets/images/furnispot_home_delivery_one_1797894876541.jpg',
    '/src/assets/images/furnispot_luxury_hero_1797894876235.jpg',
  ],
  'reading-table-black': [
    '/src/assets/images/furnispot_home_delivery_two_1797894876223.jpg',
    '/src/assets/images/furnispot_home_delivery_four_1797894876382.jpg',
  ],
  'dining-4chair-dark-marble': [
    '/src/assets/images/furnispot_exclusive_offer_1797894874574.jpg',
    '/src/assets/images/furnispot_luxury_hero_1797894876235.jpg',
  ],
  'tea-table-2chair-round': [
    '/src/assets/images/furnispot_home_delivery_four_1797894876382.jpg',
    '/src/assets/images/furnispot_exclusive_offer_1797894874574.jpg',
  ],
  'dining-table-green-marble': [
    '/src/assets/images/furnispot_exclusive_offer_1797894874574.jpg',
    '/src/assets/images/furnispot_luxury_hero_1797894876235.jpg',
  ],
  'dining-4chair-white-wood': [
    '/src/assets/images/furnispot_home_delivery_one_1797894876541.jpg',
    '/src/assets/images/furnispot_luxury_hero_1797894876235.jpg',
  ],
  'dining-6chair-white-marble': [
    '/src/assets/images/furnispot_home_delivery_three_1797894876645.jpg',
    '/src/assets/images/furnispot_exclusive_offer_1797894874574.jpg',
  ],
  'dining-4chair-slatted': [
    '/src/assets/images/furnispot_home_delivery_one_1797894876541.jpg',
    '/src/assets/images/furnispot_home_delivery_three_1797894876645.jpg',
  ],
};

export const HERO_BANNERS = [
  {
    id: 'banner-2',
    image: LUXURY_HERO_IMAGE,
    alt: 'FurniSpot — Make Your Home Beautiful With FurniSpot.',
    category: 'All' as const,
  },
];

export const SHOWCASE_CATEGORIES: CategoryCardItem[] = [
  {
    id: 'Dining Set',
    label: 'Dining Set',
    image: '/src/assets/images/furnispot_home_delivery_three_1797894876645.jpg',
    subtitleBn: 'ডাইনিং সেট কালেকশন',
  },
  {
    id: 'Chair',
    label: 'Chair',
    image: '/src/assets/images/product_kora_lounge_chair_1797892987377.jpg',
    subtitleBn: 'চেয়ার কালেকশন',
  },
  {
    id: 'Bookshelf',
    label: 'Bookshelf',
    image: '/assets/furnispot/categories/bookshelf.jpg',
    subtitleBn: 'বুকশেলফ কালেকশন',
  },
  {
    id: 'Almira',
    label: 'Almira',
    image: '/src/assets/images/product_fluted_sideboard_1797892988814.jpg',
    subtitleBn: 'আলমারি ও স্টোরেজ',
  },
];

export const OLD_SAMPLE_PRODUCT_IDS = [
  'aarav-open-bookshelf',
  'solid-teak-dining-set',
  'sora-fluted-almira',
  'cane-back-lounge-chair',
  'kora-boucle-chair',
  'veda-dining-table',
  'solis-fluted-sideboard',
  'mira-linen-sofa-set',
];

export const PRODUCT_IMAGE_PRESETS = [
  { label: 'Bar Dining Set', url: '/assets/furnispot/products/dining_set_bar_white.jpg' },
  { label: 'Reading Table', url: '/assets/furnispot/products/reading_table_black.jpg' },
  { label: '4 Chair Dark Marble', url: '/assets/furnispot/products/dining_4chair_dark_marble.jpg' },
  { label: '2 Chair Tea Table', url: '/assets/furnispot/products/tea_table_2chair_round.jpg' },
  { label: 'Green Marble Table', url: '/assets/furnispot/products/dining_table_green_marble.jpg' },
  { label: '4 Chair White Frame', url: '/assets/furnispot/products/dining_4chair_white_wood.jpg' },
  { label: '6 Chair White Marble', url: '/assets/furnispot/products/dining_6chair_white_marble.jpg' },
  { label: '4 Chair Slatted', url: '/assets/furnispot/products/dining_4chair_slatted.jpg' },
  { label: 'Bookshelf', url: '/assets/furnispot/categories/bookshelf.jpg' },
  { label: 'Dining Set', url: '/assets/furnispot/categories/dining_set.jpg' },
  { label: 'Almira', url: '/assets/furnispot/categories/almira.jpg' },
  { label: 'Chair', url: '/assets/furnispot/categories/chair.jpg' },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'dining-set-bar-white',
    name: 'Dining set',
    category: 'Dining Set',
    materialSummary: 'Seasoned Wood Top · White Powder-Coated Metal Frame',
    dimensionsLabel: '4/2.5 Feet',
    warrantyLabel: UNIVERSAL_WARRANTY_LABEL,
    deliveryInfo: 'Home Delivery Across Bangladesh',
    price: 13999,
    originalPrice: 16500,
    image: '/assets/furnispot/products/dining_set_bar_white.jpg',
    galleryImages: PRODUCT_EXTRA_GALLERY['dining-set-bar-white'],
    inStock: true,
    onSale: true,
    isBestSeller: true,
    description:
      'Modern compact bar-height dining set with natural light wood top and sturdy white steel frame, paired with two matching stools. Perfect for apartments, kitchen corners, and cafes.',
    careNote:
      'Wipe daily with a soft dry or slightly damp cloth. Keep away from prolonged standing water.',
    origin: 'Uttara Workshop, Dhaka',
    variants: [
      {
        id: 'white-natural',
        label: 'White Frame / Natural Wood',
        swatchHex: '#D8B17E',
        priceDelta: 0,
        imageUrl: '/assets/furnispot/products/dining_set_bar_white.jpg',
      },
      {
        id: 'black-walnut',
        label: 'Black Frame / Walnut Top',
        swatchHex: '#5E402B',
        priceDelta: 0,
        imageUrl: '/assets/furnispot/products/dining_4chair_slatted.jpg',
      },
    ],
  },
  {
    id: 'reading-table-black',
    name: 'Reading Table',
    category: 'Dining Set',
    materialSummary: 'Laminated Wood Top · Matte Black Steel Frame',
    dimensionsLabel: '3/2 Feet',
    warrantyLabel: UNIVERSAL_WARRANTY_LABEL,
    deliveryInfo: 'Home Delivery Across Bangladesh',
    price: 7900,
    originalPrice: 10000,
    image: '/assets/furnispot/products/reading_table_black.jpg',
    galleryImages: PRODUCT_EXTRA_GALLERY['reading-table-black'],
    inStock: true,
    onSale: true,
    isNewArrival: true,
    description:
      'Space-saving study and reading desk featuring a smooth natural wood surface and heavy-duty matte black metal frame. Ideal for students, home offices, and bedrooms.',
    careNote:
      'Clean with a soft microfiber cloth. Avoid sharp blades directly on the table surface.',
    origin: 'Uttara Workshop, Dhaka',
    variants: [
      {
        id: 'natural-black',
        label: 'Natural Oak / Matte Black',
        swatchHex: '#CFA574',
        priceDelta: 0,
        imageUrl: '/assets/furnispot/products/reading_table_black.jpg',
      },
      {
        id: 'walnut-black',
        label: 'Walnut / Matte Black',
        swatchHex: '#543A28',
        priceDelta: 0,
        imageUrl: '/src/assets/images/furnispot_home_delivery_two_1797894876223.jpg',
      },
    ],
  },
  {
    id: 'dining-4chair-dark-marble',
    name: '4 Chair Dining Table',
    category: 'Dining Set',
    materialSummary: 'Dark Marble-Finish Top · Black X-Frame & 4 Chairs',
    dimensionsLabel: '4/2.5 Feet',
    warrantyLabel: UNIVERSAL_WARRANTY_LABEL,
    deliveryInfo: 'Home Delivery Across Bangladesh',
    price: 14500,
    originalPrice: 16000,
    image: '/assets/furnispot/products/dining_4chair_dark_marble.jpg',
    galleryImages: PRODUCT_EXTRA_GALLERY['dining-4chair-dark-marble'],
    inStock: true,
    onSale: true,
    isBestSeller: true,
    description:
      'Stylish 4-chair dining table pairing a glossy dark marble-pattern tabletop and bold black steel X-legs with four ergonomic cushioned grey chairs.',
    careNote:
      'Use coasters under hot cookware and wipe the glossy surface gently with a soft cloth.',
    origin: 'Uttara Workshop, Dhaka',
    variants: [
      {
        id: 'dark-marble-grey',
        label: 'Dark Marble / Grey Chairs',
        swatchHex: '#3A3E3F',
        priceDelta: 0,
        imageUrl: '/assets/furnispot/products/dining_4chair_dark_marble.jpg',
      },
      {
        id: 'white-marble-grey',
        label: 'White Marble / Grey Chairs',
        swatchHex: '#E5E7E9',
        priceDelta: 0,
        imageUrl: '/assets/furnispot/products/dining_6chair_white_marble.jpg',
      },
    ],
  },
  {
    id: 'tea-table-2chair-round',
    name: '2 Chair Tea Table',
    category: 'Dining Set',
    materialSummary: 'Gloss White Round Top · Black Pedestal Base & 2 Chairs',
    dimensionsLabel: '2.5 Feet Round',
    warrantyLabel: UNIVERSAL_WARRANTY_LABEL,
    deliveryInfo: 'Home Delivery Across Bangladesh',
    price: 9000,
    originalPrice: 12500,
    image: '/assets/furnispot/products/tea_table_2chair_round.jpg',
    galleryImages: PRODUCT_EXTRA_GALLERY['tea-table-2chair-round'],
    inStock: true,
    onSale: true,
    isNewArrival: true,
    description:
      'Minimalist round tea and coffee table with a matte black pedestal stand and two cushioned modern white chairs. Fits effortlessly in balconies, living corners, or cafés.',
    careNote:
      'Wipe tabletop with a soft damp cloth and blot seat cushions dry immediately.',
    origin: 'Uttara Workshop, Dhaka',
    variants: [
      {
        id: 'white-black',
        label: 'White Top / White Chairs',
        swatchHex: '#F2F2F0',
        priceDelta: 0,
        imageUrl: '/assets/furnispot/products/tea_table_2chair_round.jpg',
      },
      {
        id: 'black-top',
        label: 'Black Top / White Chairs',
        swatchHex: '#252524',
        priceDelta: 0,
        imageUrl: '/src/assets/images/furnispot_home_delivery_four_1797894876382.jpg',
      },
    ],
  },
  {
    id: 'dining-table-green-marble',
    name: 'Dining Table',
    category: 'Dining Set',
    materialSummary: 'Green Marble-Finish Top · Gold Trim & Black X-Frame',
    dimensionsLabel: '4/2.5 Feet',
    warrantyLabel: UNIVERSAL_WARRANTY_LABEL,
    deliveryInfo: 'Home Delivery Across Bangladesh',
    price: 6500,
    originalPrice: 8500,
    image: '/assets/furnispot/products/dining_table_green_marble.jpg',
    galleryImages: PRODUCT_EXTRA_GALLERY['dining-table-green-marble'],
    inStock: true,
    onSale: true,
    isNewArrival: true,
    description:
      'Modern standalone dining table featuring a refined green marble-effect tabletop edged in gold trim atop a sturdy matte black steel X-frame base.',
    careNote:
      'Wipe gently with a dry or lightly damp cloth. Use trivets under very hot pots.',
    origin: 'Uttara Workshop, Dhaka',
    variants: [
      {
        id: 'green-marble',
        label: 'Green Marble / Black Base',
        swatchHex: '#56785E',
        priceDelta: 0,
        imageUrl: '/assets/furnispot/products/dining_table_green_marble.jpg',
      },
      {
        id: 'black-marble',
        label: 'Dark Marble / Black Base',
        swatchHex: '#2F3332',
        priceDelta: 0,
        imageUrl: '/assets/furnispot/products/dining_4chair_dark_marble.jpg',
      },
    ],
  },
  {
    id: 'dining-4chair-white-wood',
    name: '4 Chair Dining Table',
    category: 'Dining Set',
    materialSummary: 'Teak-Finish Wood Top · White Metal Frame & 4 Chairs',
    dimensionsLabel: '3/2 Feet',
    warrantyLabel: UNIVERSAL_WARRANTY_LABEL,
    deliveryInfo: 'Home Delivery Across Bangladesh',
    price: 11700,
    originalPrice: 14000,
    image: '/assets/furnispot/products/dining_4chair_white_wood.jpg',
    galleryImages: PRODUCT_EXTRA_GALLERY['dining-4chair-white-wood'],
    inStock: true,
    onSale: true,
    isNewArrival: true,
    description:
      'Compact 4-chair dining set crafted with warm orange-teak wood tops and backrests framed in clean white powder-coated steel. Great for modern apartments and everyday family meals.',
    careNote:
      'Dust regularly and wipe spills right away with a clean dry cloth.',
    origin: 'Uttara Workshop, Dhaka',
    variants: [
      {
        id: 'teak-white',
        label: 'Warm Teak / White Frame',
        swatchHex: '#D8742D',
        priceDelta: 0,
        imageUrl: '/assets/furnispot/products/dining_4chair_white_wood.jpg',
      },
      {
        id: 'walnut-black',
        label: 'Walnut / Black Frame',
        swatchHex: '#5D3C25',
        priceDelta: 0,
        imageUrl: '/src/assets/images/furnispot_home_delivery_one_1797894876541.jpg',
      },
    ],
  },
  {
    id: 'dining-6chair-white-marble',
    name: '6 Chair Dining Table',
    category: 'Dining Set',
    materialSummary: 'White Marble-Finish Top · Wooden Legs & 6 Chairs',
    dimensionsLabel: '5/3 Feet',
    warrantyLabel: UNIVERSAL_WARRANTY_LABEL,
    deliveryInfo: 'Home Delivery Across Bangladesh',
    price: 18500,
    originalPrice: 21500,
    image: '/assets/furnispot/products/dining_6chair_white_marble.jpg',
    galleryImages: PRODUCT_EXTRA_GALLERY['dining-6chair-white-marble'],
    inStock: true,
    onSale: true,
    isBestSeller: true,
    description:
      'Spacious 6-seater dining table combining a bright white marble-pattern top with warm natural wood legs and six comfortable cushioned white bucket chairs.',
    careNote:
      'Wipe marble-finish surface with a soft cloth and avoid abrasive cleaners.',
    origin: 'Uttara Workshop, Dhaka',
    variants: [
      {
        id: 'white-marble-6',
        label: 'White Marble / 6 White Chairs',
        swatchHex: '#EEF0F2',
        priceDelta: 0,
        imageUrl: '/assets/furnispot/products/dining_6chair_white_marble.jpg',
      },
      {
        id: 'white-marble-grey',
        label: 'White Marble / 6 Grey Chairs',
        swatchHex: '#7A8086',
        priceDelta: 0,
        imageUrl: '/src/assets/images/furnispot_home_delivery_three_1797894876645.jpg',
      },
    ],
  },
  {
    id: 'dining-4chair-slatted',
    name: '4 Chair Dining Table',
    category: 'Dining Set',
    materialSummary: 'Walnut Wood Top · White Steel Frame & 4 Chairs',
    dimensionsLabel: '4/2.5 Feet',
    warrantyLabel: UNIVERSAL_WARRANTY_LABEL,
    deliveryInfo: 'Home Delivery Across Bangladesh',
    price: 13999,
    originalPrice: 16999,
    image: '/assets/furnispot/products/dining_4chair_slatted.jpg',
    galleryImages: PRODUCT_EXTRA_GALLERY['dining-4chair-slatted'],
    inStock: true,
    onSale: true,
    isBestSeller: true,
    description:
      'Durable 4-chair family dining table featuring a rich glossy wood top and four matching wooden seat-and-backrest chairs on strong white steel frames.',
    careNote:
      'Clean wood surfaces with a soft dry cloth. Avoid harsh chemical sprays.',
    origin: 'Uttara Workshop, Dhaka',
    variants: [
      {
        id: 'walnut-white',
        label: 'Gloss Walnut / White Frame',
        swatchHex: '#9A5B2C',
        priceDelta: 0,
        imageUrl: '/assets/furnispot/products/dining_4chair_slatted.jpg',
      },
      {
        id: 'natural-white',
        label: 'Natural Oak / White Frame',
        swatchHex: '#C99E67',
        priceDelta: 0,
        imageUrl: '/src/assets/images/furnispot_home_delivery_one_1797894876541.jpg',
      },
    ],
  },
];

export const ASSURANCE_ITEMS = [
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
    detail: 'পণ্য হাতে পেয়ে মূল্য পরিশোধের সুবিধা অথবা bKash / Nagad পেমেন্ট।',
  },
  {
    label: 'মানসম্মত ফার্নিচার',
    detail: 'দৈনন্দিন ব্যবহারের জন্য মজবুত ও রুচিশীল ডিজাইনের নির্ভরযোগ্য আসবাবপত্র।',
  },
  {
    label: 'সহজ অর্ডার ব্যবস্থা',
    detail: 'ওয়েবসাইট অথবা সরাসরি WhatsApp-এর মাধ্যমে দ্রুত অর্ডার সম্পন্ন করুন।',
  },
  {
    label: 'কাস্টমার সাপোর্ট',
    detail: 'যেকোনো তথ্য বা সহায়তায় সরাসরি যোগাযোগ করুন: 01619104319।',
  },
];

export const DHAKA_DELIVERY_FEE = 800;

export interface DistrictOption {
  name: string;
  zone: 'dhaka-metro' | 'dhaka-suburb' | 'outside-dhaka';
  deliveryFee: number;
  eta: string;
  suggestedAreas: string[];
}

export const BANGLADESH_DISTRICTS: DistrictOption[] = [
  {
    name: 'Dhaka City',
    zone: 'dhaka-metro',
    deliveryFee: 800,
    eta: '1–2 Days',
    suggestedAreas: ['Uttara', 'Turag', 'Mirpur', 'Dhanmondi', 'Gulshan', 'Banani', 'Mohammadpur', 'Badda', 'Bashundhara'],
  },
  {
    name: 'Gazipur',
    zone: 'dhaka-suburb',
    deliveryFee: 1000,
    eta: '2–3 Days',
    suggestedAreas: ['Tongi', 'Joydebpur', 'Gazipur Sadar', 'Board Bazar'],
  },
  {
    name: 'Narayanganj',
    zone: 'dhaka-suburb',
    deliveryFee: 1000,
    eta: '2–3 Days',
    suggestedAreas: ['Narayanganj Sadar', 'Fatullah', 'Siddhirganj', 'Rupganj'],
  },
  {
    name: 'Savar / Ashulia',
    zone: 'dhaka-suburb',
    deliveryFee: 1000,
    eta: '2–3 Days',
    suggestedAreas: ['Savar', 'Ashulia', 'Hemayetpur', 'Dhamrai'],
  },
  {
    name: 'Chattogram',
    zone: 'outside-dhaka',
    deliveryFee: 1500,
    eta: '3–5 Days',
    suggestedAreas: ['Agrabad', 'Nasirabad', 'GEC Circle', 'Halishahar', 'Panchlaish'],
  },
  {
    name: 'Sylhet',
    zone: 'outside-dhaka',
    deliveryFee: 1500,
    eta: '3–5 Days',
    suggestedAreas: ['Zindabazar', 'Amberkhana', 'Subidbazar', 'Uposhohor'],
  },
  {
    name: 'Rajshahi',
    zone: 'outside-dhaka',
    deliveryFee: 1500,
    eta: '3–5 Days',
    suggestedAreas: ['Shaheb Bazar', 'Boalia', 'Motihar', 'Rajpara'],
  },
  {
    name: 'Khulna',
    zone: 'outside-dhaka',
    deliveryFee: 1500,
    eta: '3–5 Days',
    suggestedAreas: ['Sonadanga', 'Khalishpur', 'Boyra', 'Khulna Sadar'],
  },
  {
    name: 'Barishal',
    zone: 'outside-dhaka',
    deliveryFee: 1500,
    eta: '4–5 Days',
    suggestedAreas: ['Barishal Sadar', 'Nathullabad', 'Rupatali'],
  },
  {
    name: 'Rangpur',
    zone: 'outside-dhaka',
    deliveryFee: 1500,
    eta: '4–5 Days',
    suggestedAreas: ['Jahaj Company', 'Dhap', 'Rangpur Sadar'],
  },
  {
    name: 'Mymensingh',
    zone: 'outside-dhaka',
    deliveryFee: 1300,
    eta: '3–4 Days',
    suggestedAreas: ['Town Hall', 'Charpara', 'Mymensingh Sadar'],
  },
  {
    name: 'Cumilla',
    zone: 'outside-dhaka',
    deliveryFee: 1300,
    eta: '3–4 Days',
    suggestedAreas: ['Kandirpar', 'Shashongachha', 'Cumilla Sadar'],
  },
  {
    name: 'Bogura',
    zone: 'outside-dhaka',
    deliveryFee: 1500,
    eta: '4–5 Days',
    suggestedAreas: ['Satmatha', 'Bogura Sadar'],
  },
  {
    name: 'Other District (All Bangladesh)',
    zone: 'outside-dhaka',
    deliveryFee: 1500,
    eta: '3–6 Days',
    suggestedAreas: [],
  },
];

export function getDistrictOption(districtName: string): DistrictOption {
  return (
    BANGLADESH_DISTRICTS.find((d) => d.name === districtName) ?? BANGLADESH_DISTRICTS[0]
  );
}

export function getDeliveryFeeForSubtotal(subtotal: number, districtName: string): number {
  if (subtotal <= 0) return 0;
  if (subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  return getDistrictOption(districtName).deliveryFee;
}

export const SUBCATEGORY_OPTIONS = [
  'All',
  '4 Chair Dining',
  '6 Chair Dining',
  'Bar Dining Set',
  'Dining Table',
  'Reading Desk',
  'Tea Table',
  'Chair',
  'Bookshelf',
  'Almira',
] as const;

export type SubcategoryFilter = (typeof SUBCATEGORY_OPTIONS)[number];

export function getProductSubcategory(product: Product): Exclude<SubcategoryFilter, 'All'> {
  const name = product.name.toLowerCase();
  const id = product.id.toLowerCase();
  if (product.category === 'Chair') return 'Chair';
  if (product.category === 'Bookshelf') return 'Bookshelf';
  if (product.category === 'Almira') return 'Almira';
  if (id.includes('6chair') || name.includes('6 chair')) return '6 Chair Dining';
  if (id.includes('4chair') || name.includes('4 chair')) return '4 Chair Dining';
  if (id.includes('bar') || name.includes('bar')) return 'Bar Dining Set';
  if (id.includes('reading') || name.includes('reading') || name.includes('study')) return 'Reading Desk';
  if (id.includes('tea') || name.includes('tea') || name.includes('coffee')) return 'Tea Table';
  return 'Dining Table';
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Do you deliver all across Bangladesh?',
    answer:
      'Yes. We deliver nationwide from our Uttara, Dhaka showroom. Delivery within Dhaka City takes 1–2 business days (৳800), suburbs take 2–3 days (৳1,000), and outside Dhaka takes 3–6 days (৳1,300–৳1,500). Orders of ৳50,000 or more qualify for complimentary delivery.',
  },
  {
    question: 'How does Cash on Delivery work?',
    answer:
      'With Cash on Delivery, you can inspect your furniture upon arrival before completing payment. You may also choose to confirm orders through bKash Personal (01811678449) or Nagad Personal (01864876134) by entering your Transaction ID during checkout.',
  },
  {
    question: 'What warranty is included with FurniSpot products?',
    answer:
      'Every single product sold by FurniSpot — wooden, plastic, metal, chairs, dining sets, tables, bookshelves, and all other furniture — comes with a 2-year replacement warranty (২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি). For detailed replacement policy terms defined by the store owner, please visit our ওয়ারেন্টি নীতিমালা page or contact WhatsApp 01619104319.',
  },
  {
    question: 'Can I request a custom finish or size?',
    answer:
      'Yes. Many of our dining sets, study desks, and tea tables can be customized in wood tone or frame color at our Uttara workshop. Message us on WhatsApp at 01619104319 with your preferred measurements and finish.',
  },
  {
    question: 'Where is the FurniSpot showroom located?',
    answer:
      'Our showroom is located at Akij School (2 No Gate), Dhorongar Tag Bazar, Turag, Uttara, Dhaka. Contact us on WhatsApp (01619104319) before visiting to confirm availability of specific display models.',
  },
  {
    question: 'What if a piece arrives damaged during transit?',
    answer:
      'Please inspect your order at the time of delivery and notify our WhatsApp desk (01619104319) with photos immediately. Verified transit damage is eligible for free repair, replacement of the affected part, or return under our Return & Refund Policy.',
  },
];

export interface PolicyDocument {
  title: string;
  updated: string;
  sections: { heading: string; body: string }[];
}

export const POLICY_DOCS: Record<'return-refund' | 'privacy' | 'terms', PolicyDocument> = {
  'return-refund': {
    title: 'Return & Refund Policy',
    updated: 'Effective 2025',
    sections: [
      {
        heading: '1. Inspection at Delivery',
        body: 'We encourage every customer to inspect furniture carefully at the time of delivery before accepting the shipment. If you notice any structural fault, missing hardware, or transit damage, inform the delivery team and contact us immediately on WhatsApp (01619104319).',
      },
      {
        heading: '2. Return Eligibility',
        body: 'Standard catalog items with confirmed manufacturing defects or transit damage may be reported for replacement or return within 72 hours of delivery. Custom-built sizes or specially requested finishes are eligible for repair or part replacement rather than change-of-mind returns.',
      },
      {
        heading: '3. Exchange & Repair Process',
        body: 'Once verified via photo or showroom inspection, FurniSpot will arrange repair, replacement of the affected component, or an exchange from our Uttara workshop at no extra cost for confirmed defects.',
      },
      {
        heading: '4. Refunds',
        body: 'If a confirmed advance payment (bKash/Nagad) cannot be fulfilled or an approved return cannot be replaced, refunds are processed back to the sender’s bKash, Nagad, or bank account within 5–7 working days.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective 2025',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'When you sign in with Google or place an order, we collect only the details necessary to process your request: your display name, mobile/WhatsApp number, delivery address, district, order summary, and optional payment transaction reference.',
      },
      {
        heading: '2. How Your Information Is Used',
        body: 'Customer contact details are strictly used to confirm orders, coordinate delivery across Bangladesh, honor warranty coverage, and respond to WhatsApp or email inquiries. We never sell or rent customer data to third parties.',
      },
      {
        heading: '3. Data Protection & Access',
        body: 'Order records and profiles are stored in access-controlled Firebase Firestore collections. Only the authenticated customer who placed an order and the authorized FurniSpot store administrator can view that order’s contact details.',
      },
      {
        heading: '4. Contact & Removal Requests',
        body: 'To request updates or removal of your account profile or contact records, message us on WhatsApp at 01619104319 or email furnispot913@gmail.com.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    updated: 'Effective 2025',
    sections: [
      {
        heading: '1. Pricing & Availability',
        body: 'All product prices are displayed in Bangladeshi Taka (BDT). FurniSpot reserves the right to update stock availability, pricing, and promotional discounts. Confirmed orders retain the price shown at order placement.',
      },
      {
        heading: '2. Order Confirmation',
        body: 'Online orders placed with Cash on Delivery, bKash, or Nagad remain Pending until verified by our Uttara team via phone or WhatsApp. Advance mobile payments require a valid Transaction ID (TrxID) for manual verification.',
      },
      {
        heading: '3. Delivery Timelines',
        body: 'Estimated delivery times are 1–2 days in Dhaka City, 2–3 days in Dhaka suburbs, and 3–6 days outside Dhaka. Heavy rainfall, road conditions, or courier backlogs may occasionally affect schedules.',
      },
      {
        heading: '4. 2-Year Replacement Warranty',
        body: 'Every product sold by FurniSpot includes a universal 2-year replacement warranty (২ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি) across all furniture categories. Detailed replacement policy procedures are defined by the FurniSpot business owner and shared upon request via WhatsApp (01619104319).',
      },
    ],
  },
};

export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString('en-IN')}`;
}

export function buildWhatsAppOrderLink(order: {
  orderNumber: string;
  customerName: string;
  phone: string;
  whatsappNumber?: string;
  address: string;
  paymentMethod: string;
  trxId?: string;
  couponCode?: string;
  discountAmount?: number;
  itemsSummary: string;
  subtotal?: number;
  deliveryFee?: number;
  total: number;
}): string {
  const lines = [
    `*New FurniSpot Order #${order.orderNumber}*`,
    `Name: ${order.customerName}`,
    `Phone: ${order.phone}`,
    order.whatsappNumber && order.whatsappNumber !== order.phone
      ? `WhatsApp: ${order.whatsappNumber}`
      : null,
    `Address: ${order.address}`,
    `Payment: ${order.paymentMethod}${order.trxId ? ` (TrxID: ${order.trxId})` : ''}`,
    `Items: ${order.itemsSummary}`,
    typeof order.subtotal === 'number' ? `Subtotal: ${formatBDT(order.subtotal)}` : null,
    order.couponCode && order.discountAmount && order.discountAmount > 0
      ? `Coupon (${order.couponCode}): -${formatBDT(order.discountAmount)}`
      : null,
    typeof order.deliveryFee === 'number'
      ? `Delivery: ${order.deliveryFee === 0 ? 'Complimentary' : formatBDT(order.deliveryFee)}`
      : null,
    `Total: ${formatBDT(order.total)}`,
  ].filter(Boolean);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function getRealStockStatus(product: Product): {
  available: boolean;
  labelBn: string;
  tone: 'in-stock' | 'low-stock' | 'out-of-stock';
  maxOrderQty: number | null;
} {
  if (!product.inStock) {
    return { available: false, labelBn: 'স্টক শেষ', tone: 'out-of-stock', maxOrderQty: 0 };
  }
  if (typeof product.stockCount === 'number' && !Number.isNaN(product.stockCount)) {
    const qty = Math.max(0, Math.floor(product.stockCount));
    if (qty === 0) {
      return { available: false, labelBn: 'স্টক শেষ', tone: 'out-of-stock', maxOrderQty: 0 };
    }
    if (qty <= 3) {
      return {
        available: true,
        labelBn: `সীমিত স্টক: ${qty} টি বাকি`,
        tone: 'low-stock',
        maxOrderQty: qty,
      };
    }
    return {
      available: true,
      labelBn: `স্টকে আছে (${qty} টি)`,
      tone: 'in-stock',
      maxOrderQty: qty,
    };
  }
  return { available: true, labelBn: 'স্টকে আছে', tone: 'in-stock', maxOrderQty: null };
}

export function calculateCouponDiscount(
  subtotal: number,
  coupon: {
    type: 'percentage' | 'fixed';
    value: number;
    maxDiscount?: number;
  }
): number {
  if (subtotal <= 0) return 0;
  let discount =
    coupon.type === 'percentage'
      ? Math.round((subtotal * coupon.value) / 100)
      : Math.round(coupon.value);
  if (coupon.maxDiscount && coupon.maxDiscount > 0) {
    discount = Math.min(discount, Math.round(coupon.maxDiscount));
  }
  return Math.max(0, Math.min(discount, subtotal));
}

export const ORDER_STATUS_BN: Record<
  'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled',
  { label: string; badgeClass: string; messageBn: string }
> = {
  Pending: {
    label: 'যাচাইধীন (Pending)',
    badgeClass: 'bg-[#FFF5DF] text-[#966509]',
    messageBn: 'আপনার অর্ডারটি গ্রহণ করা হয়েছে এবং যাচাইয়ের অপেক্ষায় রয়েছে।',
  },
  Confirmed: {
    label: 'নিশ্চিতকৃত (Confirmed)',
    badgeClass: 'bg-[#EBF3FF] text-[#1D4ED8]',
    messageBn: 'অভিনন্দন! আপনার অর্ডারটি নিশ্চিত করা হয়েছে এবং প্রস্তুত হচ্ছে।',
  },
  Shipped: {
    label: 'ডেলিভারির পথে (Shipped)',
    badgeClass: 'bg-[#F3EFFE] text-[#6D28D9]',
    messageBn: 'আপনার ফার্নিচার শোরুম থেকে ডেলিভারির উদ্দেশ্যে পাঠানো হয়েছে।',
  },
  Delivered: {
    label: 'ডেলিভারি সম্পন্ন (Delivered)',
    badgeClass: 'bg-[#E9F7EF] text-[#1B4D34]',
    messageBn: 'আপনার অর্ডারটি সফলভাবে ডেলিভারি সম্পন্ন হয়েছে। ধন্যবাদ!',
  },
  Cancelled: {
    label: 'বাতিল (Cancelled)',
    badgeClass: 'bg-[#FDECEC] text-[#8B2626]',
    messageBn: 'এই অর্ডারটি বাতিল করা হয়েছে। বিস্তারিত জানতে WhatsApp-এ যোগাযোগ করুন।',
  },
};

