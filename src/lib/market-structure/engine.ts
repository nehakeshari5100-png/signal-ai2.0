import type {
  MarketStructureOutput,
  PriceZone,
  BreakoutArea,
  TrendAnalysis,
  VolatilityAnalysis,
  MarketStructureResult,
} from "./types";

export interface OHLCInput {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

function calcATR(candles: OHLCInput[], period: number): number[] {
  const tr: number[] = [];
  for (let i = 1; i < candles.length; i++) {
    tr.push(Math.max(
      candles[i].high - candles[i].low,
      Math.abs(candles[i].high - candles[i - 1].close),
      Math.abs(candles[i].low - candles[i - 1].close),
    ));
  }
  const atr: number[] = [];
  for (let i = 0; i < tr.length; i++) {
    if (i < period - 1) { atr.push(NaN); continue; }
    if (i === period - 1) {
      atr.push(tr.slice(0, period).reduce((a, b) => a + b, 0) / period);
    } else {
      atr.push((atr[i - 1] * (period - 1) + tr[i]) / period);
    }
  }
  return atr;
}

function findSwingPoints(candles: OHLCInput[]): { highs: number[]; lows: number[] } {
  const highs: number[] = [];
  const lows: number[] = [];
  const lookback = 2;

  for (let i = lookback; i < candles.length - lookback; i++) {
    const isSwingHigh = [-2, -1, 1, 2]
      .every((offset) => candles[i].high > candles[i + offset].high);
    const isSwingLow = [-2, -1, 1, 2]
      .every((offset) => candles[i].low < candles[i + offset].low);

    if (isSwingHigh) highs.push(candles[i].high);
    if (isSwingLow) lows.push(candles[i].low);
  }

  return { highs, lows };
}

function clusterLevels(prices: number[], tolerance: number): PriceZone[] {
  if (prices.length === 0) return [];

  const sorted = [...prices].sort((a, b) => a - b);
  const clusters: { prices: number[]; sum: number }[] = [];

  for (const p of sorted) {
    let added = false;
    for (const cluster of clusters) {
      const avg = cluster.sum / cluster.prices.length;
      if (avg === 0) continue;
      if (Math.abs(p - avg) / avg <= tolerance) {
        cluster.prices.push(p);
        cluster.sum += p;
        added = true;
        break;
      }
    }
    if (!added) clusters.push({ prices: [p], sum: p });
  }

  return clusters
    .map((c) => {
      const avg = c.sum / c.prices.length;
      return {
        price: avg,
        strength: Math.min(c.prices.length / 3, 1),
        touches: c.prices.length,
        low: Math.min(...c.prices),
        high: Math.max(...c.prices),
      };
    })
    .sort((a, b) => b.strength - a.strength);
}

function analyzeTrend(
  swingHighs: number[],
  swingLows: number[],
  _candles: OHLCInput[],
): TrendAnalysis {
  if (swingHighs.length < 2 && swingLows.length < 2) {
    return {
      direction: "sideways",
      strength: 50,
      duration: "N/A",
      swingHighs,
      swingLows,
    };
  }

  const recentHighs = swingHighs.slice(-5);
  const recentLows = swingLows.slice(-5);

  let higherHighs = 0;
  let lowerHighs = 0;
  let higherLows = 0;
  let lowerLows = 0;

  for (let i = 1; i < recentHighs.length; i++) {
    if (recentHighs[i] > recentHighs[i - 1]) higherHighs++;
    else if (recentHighs[i] < recentHighs[i - 1]) lowerHighs++;
  }

  for (let i = 1; i < recentLows.length; i++) {
    if (recentLows[i] > recentLows[i - 1]) higherLows++;
    else if (recentLows[i] < recentLows[i - 1]) lowerLows++;
  }

  const bullScore = higherHighs + higherLows;
  const bearScore = lowerHighs + lowerLows;
  const total = bullScore + bearScore;

  let direction: "bullish" | "bearish" | "sideways";
  let strength: number;

  if (total === 0) {
    direction = "sideways";
    strength = 50;
  } else if (bullScore > bearScore) {
    direction = "bullish";
    strength = Math.round((bullScore / total) * 100);
  } else if (bearScore > bullScore) {
    direction = "bearish";
    strength = Math.round((bearScore / total) * 100);
  } else {
    direction = "sideways";
    strength = 50;
  }

  let duration = "Short-term";
  if (swingHighs.length >= 6 || swingLows.length >= 6) duration = "Medium-term";
  if (swingHighs.length >= 10 || swingLows.length >= 10) duration = "Long-term";

  return { direction, strength, duration, swingHighs, swingLows };
}

function findBreakouts(
  candles: OHLCInput[],
  supportZones: PriceZone[],
  resistanceZones: PriceZone[],
): BreakoutArea[] {
  const breakouts: BreakoutArea[] = [];
  const lookback = candles.slice(-5);

  for (const zone of resistanceZones) {
    if (lookback.some((c) => c.close > zone.high)) {
      breakouts.push({
        type: "resistance",
        price: zone.price,
        direction: "bullish",
        strength: zone.strength,
        description: `Price broke above resistance at ${formatPrice(zone.price)}`,
      });
    }
  }

  for (const zone of supportZones) {
    if (lookback.some((c) => c.close < zone.low)) {
      breakouts.push({
        type: "support",
        price: zone.price,
        direction: "bearish",
        strength: zone.strength,
        description: `Price broke below support at ${formatPrice(zone.price)}`,
      });
    }
  }

  return breakouts;
}

function analyzeVolatility(candles: OHLCInput[], period = 14): VolatilityAnalysis {
  const atrValues = calcATR(candles, period);
  const recentAtr = atrValues.filter((v) => !isNaN(v));
  if (recentAtr.length < 2) {
    return { state: "normal", atr: 0, atrPercent: 0, percentile: 50 };
  }

  const currentAtr = recentAtr[recentAtr.length - 1];
  const price = candles[candles.length - 1].close;
  const atrPercent = price > 0 ? (currentAtr / price) * 100 : 0;

  const sorted = [...recentAtr].sort((a, b) => a - b);
  const belowOrEqual = sorted.filter((v) => v <= currentAtr).length;
  const percentile = Math.round((belowOrEqual / sorted.length) * 100);

  let state: "low" | "normal" | "high" | "extreme";
  if (percentile < 20) state = "low";
  else if (percentile < 70) state = "normal";
  else if (percentile < 90) state = "high";
  else state = "extreme";

  return { state, atr: currentAtr, atrPercent, percentile };
}

function calculateScore(
  trend: TrendAnalysis,
  volatility: VolatilityAnalysis,
  supportZones: PriceZone[],
  resistanceZones: PriceZone[],
): number {
  let score = 50;

  if (trend.direction === "bullish") score += trend.strength * 0.2;
  if (trend.direction === "bearish") score -= trend.strength * 0.1;

  if (trend.direction !== "sideways" && trend.strength > 60) score += 10;
  if (trend.direction !== "sideways" && trend.strength > 80) score += 5;

  const zoneStrength = [...supportZones, ...resistanceZones]
    .reduce((s, z) => s + z.strength, 0);
  score += Math.min(zoneStrength, 15);

  if (volatility.state === "normal") score += 10;
  else if (volatility.state === "high") score += 5;
  else if (volatility.state === "low") score -= 5;
  else if (volatility.state === "extreme") score -= 10;

  return Math.max(0, Math.min(100, Math.round(score)));
}

function formatPrice(p: number): string {
  if (p >= 1) return `$${p.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `$${p.toFixed(6)}`;
}

function generateSummary(
  trend: TrendAnalysis,
  volatility: VolatilityAnalysis,
  supportZones: PriceZone[],
  resistanceZones: PriceZone[],
  breakouts: BreakoutArea[],
  score: number,
): string {
  const parts: string[] = [];
  const dir = trend.direction.charAt(0).toUpperCase() + trend.direction.slice(1);

  parts.push(`${dir} trend with ${trend.strength}% strength (${trend.duration}).`);

  if (supportZones.length > 0) {
    const best = supportZones[0];
    parts.push(`Key support at ${formatPrice(best.price)} (${best.touches} touch${best.touches > 1 ? "es" : ""}).`);
  }
  if (resistanceZones.length > 0) {
    const best = resistanceZones[0];
    parts.push(`Key resistance at ${formatPrice(best.price)} (${best.touches} touch${best.touches > 1 ? "es" : ""}).`);
  }

  if (breakouts.length > 0) {
    parts.push(breakouts[0].description);
  }

  parts.push(`Volatility is ${volatility.state} (ATR: ${volatility.atrPercent.toFixed(2)}%).`);

  if (score >= 70) parts.push("Favorable market structure for trend continuation.");
  else if (score >= 40) parts.push("Mixed structure — manage risk carefully.");
  else parts.push("Weak structure — consider waiting for confirmation.");

  return parts.join(" ");
}

export function analyzeMarketStructure(
  candles: OHLCInput[],
  coinId: string,
  symbol: string,
  name: string,
): MarketStructureResult {
  if (!candles || candles.length < 10) {
    return {
      data: null,
      error: { code: "INSUFFICIENT_DATA", message: "Need at least 10 candles" },
    };
  }

  const price = candles[candles.length - 1].close;
  const tolerance = price >= 1 ? 0.01 : 0.02;

  const { highs, lows } = findSwingPoints(candles);

  const supportZones = clusterLevels(lows, tolerance);
  const resistanceZones = clusterLevels(highs, tolerance);

  const trend = analyzeTrend(highs, lows, candles);
  const volatility = analyzeVolatility(candles);
  const breakouts = findBreakouts(candles, supportZones, resistanceZones);
  const score = calculateScore(trend, volatility, supportZones, resistanceZones);
  const summary = generateSummary(trend, volatility, supportZones, resistanceZones, breakouts, score);

  return {
    data: {
      coinId,
      symbol: symbol.toUpperCase(),
      name,
      price,
      timestamp: Date.now(),
      trend,
      supportZones,
      resistanceZones,
      breakoutAreas: breakouts,
      volatility,
      score,
      summary,
    },
    error: null,
  };
}
