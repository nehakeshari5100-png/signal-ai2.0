export interface TradingLevels {
  entry: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  takeProfit3: number;
}

export type SignalAction = "BUY" | "SELL" | "WAIT";

export interface SignalOutput {
  coinId: string;
  symbol: string;
  name: string;
  price: number;
  timestamp: number;
  signal: SignalAction;
  grade: "Strong Buy" | "Buy" | "Wait" | "Sell" | "Strong Sell";
  confidence: "high" | "medium" | "low";
  confluenceScore: number;
  levels: TradingLevels;
  atrPercent: number;
  marketCondition: string;
  reasons: string[];
  summary: string;
}

export type SignalResult =
  | { data: SignalOutput; error: null }
  | { data: null; error: { code: string; message: string } };
