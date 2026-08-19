export interface MoneyV2 {
  amount: string;
  currencyCode: 'USD' | 'EUR' | 'GBP' | 'JPY' | 'CAD';
}

export interface Image {
  id?: string;
  url: string;
  altText?: string;
  width?: number;
  height?: number;
}

export interface SelectedOption {
  name: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  title: string;
  price: MoneyV2;
  compareAtPrice?: MoneyV2 | null;
  availableForSale: boolean;
  quantityAvailable: number;
  selectedOptions: SelectedOption[];
  image?: Image;
  sku?: string;
}

export interface ProductOption {
  id: string;
  name: string;
  values: string[];
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
  avatar?: string;
}

export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml?: string;
  productType: string;
  vendor: string;
  tags: string[];
  category: 'Apparel' | 'Footwear' | 'Accessories' | 'Tech' | 'Home & Living';
  collections: string[];
  featuredImage: Image;
  images: Image[];
  options: ProductOption[];
  variants: ProductVariant[];
  priceRange: {
    minVariantPrice: MoneyV2;
    maxVariantPrice: MoneyV2;
  };
  compareAtPriceRange?: {
    minVariantPrice: MoneyV2;
    maxVariantPrice: MoneyV2;
  };
  availableForSale: boolean;
  totalInventory: number;
  badge?: 'New Drop' | 'Best Seller' | 'Limited Edition' | 'Sale' | 'Staff Pick';
  rating: number;
  reviewsCount: number;
  reviews: Review[];
  details: {
    materials: string;
    care: string;
    origin: string;
    fitGuide?: string;
    dimensions?: string;
  };
}

export interface Collection {
  id: string;
  handle: string;
  title: string;
  description: string;
  image?: Image;
  productsCount: number;
}

export interface CartLine {
  id: string;
  quantity: number;
  merchandise: ProductVariant & {
    product: {
      id: string;
      title: string;
      handle: string;
      vendor: string;
      featuredImage: Image;
    };
  };
  cost: {
    totalAmount: MoneyV2;
    subtotalAmount: MoneyV2;
  };
  attributes?: { key: string; value: string }[];
}

export interface CartDiscountAllocation {
  discountedAmount: MoneyV2;
  code?: string;
  title?: string;
}

export interface Cart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  lines: CartLine[];
  cost: {
    subtotalAmount: MoneyV2;
    totalAmount: MoneyV2;
    totalTaxAmount: MoneyV2;
    totalDutyAmount?: MoneyV2;
  };
  discountCodes: { code: string; applicable: boolean; percentage?: number }[];
  note?: string;
  updatedAt: string;
}

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'title-asc'
  | 'title-desc'
  | 'rating-desc'
  | 'newest';

export interface FilterState {
  category: string;
  minPrice: number;
  maxPrice: number;
  inStockOnly: boolean;
  selectedColors: string[];
  selectedSizes: string[];
  searchQuery: string;
  sortBy: SortOption;
  tag?: string;
}

export interface GraphQLTelemetry {
  id: string;
  timestamp: string;
  operationName: string;
  query: string;
  variables?: Record<string, any>;
  durationMs: number;
  status: 'SUCCESS' | 'ERROR' | 'FALLBACK';
  responseSummary: string;
}

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'CAD';

export interface CurrencyRate {
  code: CurrencyCode;
  symbol: string;
  rate: number; // relative to USD
  format: (amount: number) => string;
}
