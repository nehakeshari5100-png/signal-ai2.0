import type { ConfluenceOutput } from "./types";

export function createFallbackConfluence(
  coinId: string,
  symbol: string,
  name: string,
  price: number,
  note: string,
): ConfluenceOutput {
  const component = { score: 0, max: 0, reasoning: note };
  return {
    coinId,
    symbol,
    name,
    price,
    timestamp: Date.now(),
    confluenceScore: 0,
    confidence: "low",
    grade: "C",
    levels: {
      entry: price,
      stopLoss: price > 0 ? price * 0.95 : 0,
      takeProfit1: price > 0 ? price * 1.05 : 0,
      takeProfit2: price > 0 ? price * 1.10 : 0,
      takeProfit3: price > 0 ? price * 1.15 : 0,
    },
    atrPercent: 0,
    marketCondition: "Data unavailable",
    components: {
      trend: { ...component, max: 25 },
      marketStructure: { ...component, max: 25 },
      ema: { ...component, max: 15 },
      rsi: { ...component, max: 10 },
      volume: { ...component, max: 15 },
      momentum: { ...component, max: 10 },
    },
    reasoning: note,
  };
}
