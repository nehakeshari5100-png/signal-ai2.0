import type { MarketStructureOutput } from "@/lib/market-structure/types";
import type { IndicatorOutput } from "@/lib/indicators/types";
import type { ConfluenceOutput, ComponentScore, ConfluenceResult, TradingLevels } from "./types";

function scoreTrend(ms: MarketStructureOutput): ComponentScore {
  const { direction, strength } = ms.trend;

  if (direction === "bullish") {
    const score = Math.min(25, Math.round(12 + (strength / 100) * 13));
    return { score, max: 25, reasoning: `Bullish trend at ${strength}% strength` };
  }

  if (direction === "bearish") {
    const score = Math.round(8 - (strength / 100) * 8);
    return { score: Math.max(0, score), max: 25, reasoning: `Bearish trend at ${strength}% strength` };
  }

  return { score: 12, max: 25, reasoning: "Sideways trend, no clear direction" };
}

function scoreMarketStructure(ms: MarketStructureOutput): ComponentScore {
  const rawScore = ms.score;
  const breakoutBonus = ms.breakoutAreas.length > 0 ? 3 : 0;
  const supportClarity = ms.supportZones.length > 0 ? Math.round(ms.supportZones[0].strength * 3) : 0;
  const resistanceClarity = ms.resistanceZones.length > 0 ? Math.round(ms.resistanceZones[0].strength * 2) : 0;

  const score = Math.min(25, Math.round((rawScore / 100) * 17) + breakoutBonus + supportClarity + resistanceClarity);

  const parts: string[] = [];
  if (breakoutBonus > 0) parts.push("active breakout");
  if (ms.supportZones.length > 0) parts.push(`${ms.supportZones[0].touches} support touches`);
  if (ms.resistanceZones.length > 0) parts.push(`${ms.resistanceZones[0].touches} resistance touches`);

  return {
    score,
    max: 25,
    reasoning: `Structure score ${rawScore}/100${parts.length > 0 ? ` (${parts.join(", ")})` : ""}`,
  };
}

function scoreEMA(indicator: IndicatorOutput): ComponentScore {
  const { ema, price } = indicator;
  let score = 0;
  let details: string[] = [];

  if (ema.ema20 !== null) {
    if (price > ema.ema20) { score += 5; details.push("price>EMA20"); }
    else { score += 1; details.push("price<EMA20"); }
  }
  if (ema.ema50 !== null) {
    if (price > ema.ema50) { score += 4; details.push("price>EMA50"); }
    else { score += 1; details.push("price<EMA50"); }
  }
  if (ema.ema200 !== null) {
    if (price > ema.ema200) { score += 3; details.push("price>EMA200"); }
    else { score += 1; details.push("price<EMA200"); }
  }

  if (ema.ema20 !== null && ema.ema50 !== null && ema.ema200 !== null) {
    const aligned = ema.ema20 > ema.ema50 && ema.ema50 > ema.ema200;
    if (aligned) { score += 3; details.push("bullish alignment"); }
  }

  return {
    score: Math.min(15, score),
    max: 15,
    reasoning: details.length > 0 ? details.join(", ") : "Insufficient EMA data",
  };
}

function scoreRSI(indicator: IndicatorOutput): ComponentScore {
  const rsi = indicator.rsi;
  if (rsi.value === null) {
    return { score: 5, max: 10, reasoning: "RSI unavailable" };
  }

  if (rsi.value >= 50 && rsi.value < 70) {
    const score = Math.round(6 + ((rsi.value - 50) / 20) * 4);
    return { score, max: 10, reasoning: `RSI ${rsi.value.toFixed(1)} — bullish momentum` };
  }

  if (rsi.value >= 70) {
    const overExt = Math.min(rsi.value - 70, 15);
    const score = Math.round(7 - (overExt / 15) * 5);
    return { score: Math.max(2, score), max: 10, reasoning: `RSI ${rsi.value.toFixed(1)} — overbought, caution` };
  }

  if (rsi.value <= 30) {
    const overExt = Math.min(30 - rsi.value, 15);
    const score = Math.round(4 + (overExt / 15) * 3);
    return { score: Math.min(7, score), max: 10, reasoning: `RSI ${rsi.value.toFixed(1)} — oversold, potential bounce` };
  }

  const score = Math.round(3 + ((rsi.value - 30) / 20) * 3);
  return { score: Math.max(3, Math.min(6, score)), max: 10, reasoning: `RSI ${rsi.value.toFixed(1)} — neutral zone` };
}

function scoreVolume(indicator: IndicatorOutput): ComponentScore {
  const vol = indicator.volume;

  if (vol.value === "increasing") {
    const ratioScore = Math.min(6, Math.round((vol.ratio - 1) * 6));
    return {
      score: Math.min(15, 9 + ratioScore),
      max: 15,
      reasoning: `Volume ${vol.ratio}x above avg — strong participation`,
    };
  }

  if (vol.value === "decreasing") {
    const ratioScore = Math.min(4, Math.round((1 - vol.ratio) * 6));
    return {
      score: Math.max(2, 6 - ratioScore),
      max: 15,
      reasoning: `Volume ${vol.ratio}x of avg — declining participation`,
    };
  }

  return { score: 8, max: 15, reasoning: `Volume at ${vol.ratio}x of avg — neutral` };
}

function scoreMomentum(indicator: IndicatorOutput): ComponentScore {
  const mom = indicator.momentum;

  if (mom.signal === "positive") {
    const strength = Math.min(4, Math.round(Math.abs(mom.value) / 2));
    return {
      score: Math.min(10, 6 + strength),
      max: 10,
      reasoning: `Momentum +${mom.value.toFixed(1)}% — positive rate of change`,
    };
  }

  if (mom.signal === "negative") {
    const strength = Math.min(3, Math.round(Math.abs(mom.value) / 3));
    return {
      score: Math.max(1, 4 - strength),
      max: 10,
      reasoning: `Momentum ${mom.value.toFixed(1)}% — negative rate of change`,
    };
  }

  return { score: 5, max: 10, reasoning: `Momentum ${mom.value.toFixed(1)}% — flat` };
}

function computeConfidence(score: number): "low" | "medium" | "high" {
  if (score >= 75) return "high";
  if (score >= 50) return "medium";
  return "low";
}

function computeGrade(score: number): "A+" | "A" | "B" | "C" {
  if (score >= 90) return "A+";
  if (score >= 75) return "A";
  if (score >= 50) return "B";
  return "C";
}

function buildReasoning(components: ConfluenceOutput["components"]): string {
  const lines: string[] = [];

  const entries: [string, ComponentScore][] = [
    ["Trend", components.trend],
    ["Structure", components.marketStructure],
    ["EMA", components.ema],
    ["RSI", components.rsi],
    ["Volume", components.volume],
    ["Momentum", components.momentum],
  ];

  for (const [label, comp] of entries) {
    const pct = comp.max > 0 ? Math.round((comp.score / comp.max) * 100) : 0;
    lines.push(`${label}: ${comp.score}/${comp.max} (${pct}%) — ${comp.reasoning}`);
  }

  return lines.join("\n");
}

function getAdaptiveMultipliers(atrPercent: number): { sl: number; tp1: number; tp2: number; tp3: number } {
  if (atrPercent > 5) {
    return { sl: 0.4, tp1: 0.25, tp2: 0.5, tp3: 1.0 };
  }
  if (atrPercent > 2.5) {
    return { sl: 0.8, tp1: 0.5, tp2: 1.0, tp3: 2.0 };
  }
  if (atrPercent > 1) {
    return { sl: 1.5, tp1: 1.0, tp2: 2.0, tp3: 3.5 };
  }
  return { sl: 2.0, tp1: 1.5, tp2: 3.0, tp3: 5.0 };
}

function computeLevels(
  price: number,
  atrPercent: number,
  direction: "bullish" | "bearish" | "sideways",
): TradingLevels {
  const m = getAdaptiveMultipliers(atrPercent);
  const atr = (atrPercent / 100) * price;

  const sl = direction === "bullish" ? price - m.sl * atr : price + m.sl * atr;
  const tp1 = direction === "bullish" ? price + m.tp1 * atr : price - m.tp1 * atr;
  const tp2 = direction === "bullish" ? price + m.tp2 * atr : price - m.tp2 * atr;
  const tp3 = direction === "bullish" ? price + m.tp3 * atr : price - m.tp3 * atr;

  const levels = {
    entry: price,
    stopLoss: direction === "sideways" ? price - m.sl * atr : sl,
    takeProfit1: direction === "sideways" ? price + m.tp1 * atr : tp1,
    takeProfit2: direction === "sideways" ? price + m.tp2 * atr : tp2,
    takeProfit3: direction === "sideways" ? price + m.tp3 * atr : tp3,
  };

  if (levels.stopLoss <= 0) levels.stopLoss = price * 0.98;
  if (levels.takeProfit1 < 0) levels.takeProfit1 = price * 1.02;
  if (levels.takeProfit2 < 0) levels.takeProfit2 = price * 1.04;
  if (levels.takeProfit3 < 0) levels.takeProfit3 = price * 1.08;

  return levels;
}

function computeMarketCondition(
  direction: "bullish" | "bearish" | "sideways",
  volatility: string,
): string {
  const dir = direction.charAt(0).toUpperCase() + direction.slice(1);
  const vol = volatility.charAt(0).toUpperCase() + volatility.slice(1);
  return `${dir} • ${vol} Volatility`;
}

function validateCrossConsistency(
  ms: MarketStructureOutput,
  ind: IndicatorOutput,
): string | null {
  if (ms.coinId !== ind.coinId) {
    return `Asset mismatch: MS is for ${ms.coinId} (${ms.symbol}, $${ms.price}) but IND is for ${ind.coinId} (${ind.symbol}, $${ind.price})`;
  }
  const priceRatio = ms.price > 0 && ind.price > 0
    ? Math.abs(ms.price - ind.price) / Math.max(ms.price, ind.price)
    : 0;
  if (priceRatio > 0.05) {
    return `Price mismatch for ${ms.coinId}: MS price=$${ms.price} vs IND price=$${ind.price} (${(priceRatio * 100).toFixed(1)}% difference)`;
  }
  return null;
}

export function calculateConfluence(
  marketStructure: MarketStructureOutput,
  indicators: IndicatorOutput,
  currentPrice?: number,
): ConfluenceResult {
  const errorMsg = validateCrossConsistency(marketStructure, indicators);
  if (errorMsg) {
    console.error(`[CONFLUENCE] Cross-validation FAILED: ${errorMsg}`);
    return { data: null, error: { code: "CROSS_VALIDATION_FAILED", message: errorMsg } };
  }

  const trend = scoreTrend(marketStructure);
  const marketStructureScore = scoreMarketStructure(marketStructure);
  const ema = scoreEMA(indicators);
  const rsi = scoreRSI(indicators);
  const volume = scoreVolume(indicators);
  const momentum = scoreMomentum(indicators);

  const totalScore = trend.score + marketStructureScore.score + ema.score + rsi.score + volume.score + momentum.score;

  const components = {
    trend,
    marketStructure: marketStructureScore,
    ema,
    rsi,
    volume,
    momentum,
  };

  const atrPercent = indicators.atr.percent;
  const usePrice = currentPrice && currentPrice > 0 ? currentPrice : marketStructure.price;
  const levels = computeLevels(usePrice, atrPercent, marketStructure.trend.direction);
  const marketCondition = computeMarketCondition(marketStructure.trend.direction, marketStructure.volatility.state);

  return {
    data: {
      coinId: marketStructure.coinId,
      symbol: marketStructure.symbol,
      name: marketStructure.name,
      price: usePrice,
      timestamp: Date.now(),
      confluenceScore: totalScore,
      confidence: computeConfidence(totalScore),
      grade: computeGrade(totalScore),
      levels,
      atrPercent,
      marketCondition,
      components,
      reasoning: buildReasoning(components),
    },
    error: null,
  };
}
