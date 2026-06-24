import type { MarketStructureOutput } from "@/lib/market-structure/types";
import type { IndicatorOutput } from "@/lib/indicators/types";

export interface ComponentScore {
  score: number;
  max: number;
  reasoning: string;
}

export interface TradingLevels {
  entry: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  takeProfit3: number;
}

export interface ConfluenceOutput {
  coinId: string;
  symbol: string;
  name: string;
  price: number;
  timestamp: number;

  confluenceScore: number;
  confidence: "low" | "medium" | "high";
  grade: "A+" | "A" | "B" | "C";

  levels: TradingLevels;
  atrPercent: number;
  marketCondition: string;

  components: {
    trend: ComponentScore;
    marketStructure: ComponentScore;
    ema: ComponentScore;
    rsi: ComponentScore;
    volume: ComponentScore;
    momentum: ComponentScore;
  };

  reasoning: string;
}

export type ConfluenceResult =
  | { data: ConfluenceOutput; error: null }
  | { data: null; error: { code: string; message: string } };
