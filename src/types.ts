export interface MarketPriceEntry {
  price: number;
  label: string;
  title: string;
  imageUrl?: string;
}

export type CategoryKey =
  | 'all'
  | 'meyve-sebze'
  | 'et-tavuk'
  | 'sut-kahvaltilik'
  | 'bakliyat-gida'
  | 'icecek-atistirmalik'
  | 'temizlik-bakim'
  | 'kafe-sosyal'
  | 'kira-fatura'
  | 'teknoloji-giyim';

export interface PriceItem {
  id: string;
  name: string;
  sampleTitle?: string;
  category: Exclude<CategoryKey, 'all'>;
  isGrocery?: boolean;
  price: number;
  cheapestMarket: string;
  cheapestMarketKey: string;
  imageUrl: string;
  fallbackImage?: string;
  marketPrices: Record<string, MarketPriceEntry>;
  indexTime?: string | null;
  live: boolean;
}

export interface WageInfo {
  year: number;
  net: number;
  gross: number;
  currency: string;
  symbol: string;
  label: string;
}

export interface FilterOption {
  key: string;
  label: string;
}

export interface PricesPayload {
  updatedAt: string;
  source: string;
  liveGroceryCount: number;
  totalCount: number;
  wage: WageInfo;
  markets: FilterOption[];
  categories: FilterOption[];
  items: PriceItem[];
}
