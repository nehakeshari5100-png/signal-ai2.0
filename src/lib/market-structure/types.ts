export interface PriceZone {
  price: number;
  strength: number;
  touches: number;
  high: number;
  low: number;
}

export interface BreakoutArea {
  type: "resistance" | "support";
  price: number;
  direction: "bullish" | "bearish";
  strength: number;
  description: string;
}

export interface TrendAnalysis {
  direction: "bullish" | "bearish" | "sideways";
  strength: number;
  duration: string;
  swingHighs: number[];
  swingLows: number[];
}

export interface VolatilityAnalysis {
  state: "low" | "normal" | "high" | "extreme";
  atr: number;
  atrPercent: number;
  percentile: number;
}

export interface MarketStructureOutput {
  coinId: string;
  symbol: string;
  name: string;
  price: number;
  timestamp: number;
  trend: TrendAnalysis;
  supportZones: PriceZone[];
  resistanceZones: PriceZone[];
  breakoutAreas: BreakoutArea[];
  volatility: VolatilityAnalysis;
  score: number;
  summary: string;
}

export interface MarketStructureError {
  code: string;
  message: string;
}

export type MarketStructureResult =
  | { data: MarketStructureOutput; error: null }
  | { data: null; error: MarketStructureError };
