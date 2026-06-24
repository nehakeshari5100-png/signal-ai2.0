export interface CoinGeckoConfig {
  apiKey?: string;
  baseUrl: string;
  timeout: number;
  cacheTtl: number;
  maxRetries: number;
  rateLimitPerMinute: number;
}

export interface CoinPrice {
  usd: number;
  usd_24h_change: number;
  usd_24h_vol: number;
  usd_market_cap: number;
  last_updated_at: number;
}

export interface CoinListItem {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number | null;
  total_volume: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d_in_currency?: number;
  circulating_supply: number;
  total_supply: number | null;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  sparkline_in_7d?: { price: number[] };
}

export interface OHLCData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface TrendingCoin {
  item: {
    id: string;
    coin_id: number;
    name: string;
    symbol: string;
    market_cap_rank: number | null;
    thumb: string;
    small: string;
    large: string;
    slug: string;
    price_btc: number;
    score: number;
    data: {
      price: string;
      price_btc: string;
      price_change_percentage_24h: { usd: number };
      market_cap: string;
      market_cap_btc: string;
      total_volume: string;
      total_volume_btc: string;
      sparkline: string;
      content: string | null;
    };
  };
}

export interface TrendingResponse {
  coins: TrendingCoin[];
  exchanges: unknown[];
}

export interface CoinGeckoError {
  status: {
    error_code: number;
    error_message: string;
  };
}

export type TimeRange = "1" | "7" | "14" | "30" | "90" | "180" | "365" | "max";

export interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

export interface MarketDataResult<T> {
  data: T | null;
  error: MarketDataError | null;
  stale: boolean;
}

export interface MarketDataError {
  code: "RATE_LIMITED" | "NOT_FOUND" | "TIMEOUT" | "NETWORK" | "INVALID_COIN" | "BROKEN_RESPONSE" | "UNAUTHORIZED" | "CANCELLED";
  message: string;
  retryAfter?: number;
}
