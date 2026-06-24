export interface OHLCInput {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface EMAOutput {
  ema20: number | null;
  ema50: number | null;
  ema200: number | null;
}

export interface RSIOutput {
  value: number | null;
  signal: "overbought" | "oversold" | "neutral";
}

export interface ATRIndicatorOutput {
  value: number;
  percent: number;
}

export interface VolumeTrendOutput {
  value: "increasing" | "decreasing" | "neutral";
  ratio: number;
}

export interface MomentumOutput {
  value: number;
  signal: "positive" | "negative" | "neutral";
}

export interface TrendStrengthOutput {
  value: number;
  label: "strong" | "moderate" | "weak";
}

export interface IndicatorOutput {
  coinId: string;
  symbol: string;
  name: string;
  price: number;
  timestamp: number;
  ema: EMAOutput;
  rsi: RSIOutput;
  atr: ATRIndicatorOutput;
  volume: VolumeTrendOutput;
  momentum: MomentumOutput;
  trendStrength: TrendStrengthOutput;
}

export type IndicatorResult =
  | { data: IndicatorOutput; error: null }
  | { data: null; error: { code: string; message: string } };
