export type AnalysisType = "technical" | "fundamental" | "sentiment" | "comprehensive";

export type ScanInterval = "1m" | "5m" | "15m" | "30m" | "1h" | "4h" | "1d" | "1w";

export type MarketStatus = "pre-market" | "market-open" | "after-hours" | "market-closed";

export interface StockSymbol {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
}

export interface PriceData {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface AnalysisResult {
  id: string;
  symbol: string;
  type: AnalysisType;
  summary: string;
  confidence: number;
  signals: Signal[];
  created_at: string;
}

export interface Signal {
  type: "bullish" | "bearish" | "neutral";
  indicator: string;
  description: string;
  strength: number;
}

export interface ScanResult {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  signal: "buy" | "sell" | "hold";
  confidence: number;
  reason: string;
  scanned_at: string;
}

export interface WatchlistItem {
  id: string;
  symbol: string;
  name: string;
  added_at: string;
  notes?: string;
}

export interface UserPreferences {
  theme: "dark" | "light";
  default_analysis_type: AnalysisType;
  watchlist_symbols: string[];
  notifications_enabled: boolean;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: "success" | "error";
}
