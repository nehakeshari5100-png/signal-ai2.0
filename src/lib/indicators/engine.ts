import type {
  OHLCInput,
  IndicatorOutput,
  IndicatorResult,
  EMAOutput,
  RSIOutput,
  ATRIndicatorOutput,
  VolumeTrendOutput,
  MomentumOutput,
  TrendStrengthOutput,
} from "./types";

function calcSMA(values: number[], period: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) { result.push(NaN); continue; }
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) sum += values[j];
    result.push(sum / period);
  }
  return result;
}

function calcEMA(values: number[], period: number): number[] {
  const sma = calcSMA(values, period);
  const multiplier = 2 / (period + 1);
  const ema: number[] = [];
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) { ema.push(NaN); continue; }
    if (i === period - 1) { ema.push(sma[i]); continue; }
    ema.push((values[i] - ema[i - 1]) * multiplier + ema[i - 1]);
  }
  return ema;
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

function calcRSI(closes: number[], period: number): number[] {
  const rsi: number[] = [NaN];
  let avgGain = 0;
  let avgLoss = 0;

  for (let i = 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;

    if (i < period) {
      avgGain += gain;
      avgLoss += loss;
      rsi.push(NaN);
      continue;
    }

    if (i === period) {
      avgGain = avgGain / period;
      avgLoss = avgLoss / period;
    } else {
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
    }

    if (avgLoss === 0) {
      rsi.push(100);
    } else {
      const rs = avgGain / avgLoss;
      rsi.push(100 - 100 / (1 + rs));
    }
  }

  return rsi;
}

function calcROC(closes: number[], period: number): number[] {
  const roc: number[] = [];
  for (let i = 0; i < closes.length; i++) {
    if (i < period) { roc.push(NaN); continue; }
    roc.push(((closes[i] - closes[i - period]) / closes[i - period]) * 100);
  }
  return roc;
}

function calcVolumeSMA(volumes: number[], period: number): number[] {
  return calcSMA(volumes, period);
}

function lastValid(arr: number[]): number | null {
  if (arr.length === 0) return null;
  const last = arr[arr.length - 1];
  return last !== null && !isNaN(last) ? last : null;
}

function computeEMA(closes: number[]): EMAOutput {
  const ema20 = calcEMA(closes, 20);
  const ema50 = calcEMA(closes, 50);
  const ema200 = calcEMA(closes, 200);

  return {
    ema20: lastValid(ema20),
    ema50: lastValid(ema50),
    ema200: lastValid(ema200),
  };
}

function computeRSI(closes: number[]): RSIOutput {
  const rsiValues = calcRSI(closes, 14);
  const last = rsiValues.length > 0 ? rsiValues[rsiValues.length - 1] : null;

  if (last === null || isNaN(last)) {
    return { value: null, signal: "neutral" };
  }

  let signal: RSIOutput["signal"] = "neutral";
  if (last >= 70) signal = "overbought";
  else if (last <= 30) signal = "oversold";

  return { value: Math.round(last * 100) / 100, signal };
}

function computeATR(candles: OHLCInput[], closes: number[]): ATRIndicatorOutput {
  const atrValues = calcATR(candles, 14);
  const last = atrValues.length > 0 ? atrValues[atrValues.length - 1] : 0;
  const price = closes[closes.length - 1];

  return {
    value: Math.round(last * 100) / 100,
    percent: price > 0 ? Math.round((last / price) * 10000) / 100 : 0,
  };
}

function computeVolumeTrend(candles: OHLCInput[]): VolumeTrendOutput {
  const volumes = candles.map((c) => c.close * (c.high - c.low));
  const volSMA = calcVolumeSMA(volumes, 20);
  const lastVol = volumes[volumes.length - 1];
  const avgVol = volSMA[volSMA.length - 1];

  if (!avgVol || isNaN(avgVol) || avgVol === 0) {
    return { value: "neutral", ratio: 1 };
  }

  const ratio = lastVol / avgVol;

  let value: VolumeTrendOutput["value"] = "neutral";
  if (ratio > 1.5) value = "increasing";
  else if (ratio < 0.5) value = "decreasing";

  return { value, ratio: Math.round(ratio * 100) / 100 };
}

function computeMomentum(closes: number[]): MomentumOutput {
  const roc = calcROC(closes, 14);
  const last = roc.length > 0 ? roc[roc.length - 1] : null;

  if (last === null || isNaN(last)) {
    return { value: 0, signal: "neutral" };
  }

  const value = Math.round(last * 100) / 100;
  let signal: MomentumOutput["signal"] = "neutral";
  if (value > 2) signal = "positive";
  else if (value < -2) signal = "negative";

  return { value, signal };
}

function computeTrendStrength(
  closes: number[],
  ema: EMAOutput,
  rsi: RSIOutput,
  momentum: MomentumOutput,
): TrendStrengthOutput {
  let score = 50;

  if (ema.ema20 !== null && ema.ema50 !== null) {
    if (ema.ema20 > ema.ema50) score += 10;
    else score -= 10;
  }
  if (ema.ema50 !== null && ema.ema200 !== null) {
    if (ema.ema50 > ema.ema200) score += 5;
    else score -= 5;
  }

  if (rsi.value !== null) {
    if (rsi.value > 50) score += 5;
    else if (rsi.value < 50) score -= 5;
    if (rsi.value > 60) score += 5;
    else if (rsi.value < 40) score -= 5;
  }

  if (momentum.signal === "positive") score += 10;
  else if (momentum.signal === "negative") score -= 10;

  const lastPrice = closes[closes.length - 1];
  if (ema.ema20 !== null && lastPrice > ema.ema20) score += 5;
  else if (ema.ema20 !== null) score -= 5;
  if (ema.ema50 !== null && lastPrice > ema.ema50) score += 5;
  else if (ema.ema50 !== null) score -= 5;
  if (ema.ema200 !== null && lastPrice > ema.ema200) score += 5;
  else if (ema.ema200 !== null) score -= 5;

  const final = Math.max(0, Math.min(100, score));

  let label: TrendStrengthOutput["label"] = "moderate";
  if (final >= 70) label = "strong";
  else if (final <= 30) label = "weak";

  return { value: final, label };
}

export function calculateIndicators(
  candles: OHLCInput[],
  coinId: string,
  symbol: string,
  name: string,
): IndicatorResult {
  if (!candles || candles.length < 20) {
    console.log(`[INDICATORS] FAIL: ${coinId} — insufficient candles: ${candles?.length || 0} (need ≥20)`);
    return {
      data: null,
      error: { code: "INSUFFICIENT_DATA", message: "Need at least 20 candles" },
    };
  }

  const closes = candles.map((c) => c.close);
  const price = closes[closes.length - 1];

  const ema = computeEMA(closes);
  const rsi = computeRSI(closes);
  const atr = computeATR(candles, closes);
  const volume = computeVolumeTrend(candles);
  const momentum = computeMomentum(closes);
  const trendStrength = computeTrendStrength(closes, ema, rsi, momentum);

  console.log(`[INDICATORS] OK: ${coinId} — candles=${candles.length} EMA20=${ema.ema20} RSI=${rsi.value} ATR=${atr.value} VOL=${volume.value} MOM=${momentum.value} STR=${trendStrength.value}`);

  return {
    data: {
      coinId,
      symbol: symbol.toUpperCase(),
      name,
      price,
      timestamp: Date.now(),
      ema,
      rsi,
      atr,
      volume,
      momentum,
      trendStrength,
    },
    error: null,
  };
}
