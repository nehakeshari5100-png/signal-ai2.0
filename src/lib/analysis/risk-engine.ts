import type { AnalysisSnapshot } from "./types";

export interface RiskMetrics {
  signal: "BUY" | "SELL" | "WAIT";
  entry: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  takeProfit3: number;
  riskAmount: number;
  reward1Amount: number;
  reward2Amount: number;
  reward3Amount: number;
  riskPercent: number;
  reward1Percent: number;
  reward2Percent: number;
  reward3Percent: number;
  rr1: number;
  rr2: number;
  rr3: number;
  confidence: string;
  score: number;
  grade: string;
}

export function computeRisk(snapshot: AnalysisSnapshot): RiskMetrics {
  const { confluence } = snapshot;
  const sig = snapshot.signal;
  const { levels } = confluence;
  const { entry, stopLoss, takeProfit1, takeProfit2, takeProfit3 } = levels;
  const isBearish = sig.signal === "SELL";

  const riskAmount = isBearish
    ? stopLoss - entry
    : entry - stopLoss;

  const reward1Amount = isBearish
    ? entry - takeProfit1
    : takeProfit1 - entry;

  const reward2Amount = isBearish
    ? entry - takeProfit2
    : takeProfit2 - entry;

  const reward3Amount = isBearish
    ? entry - takeProfit3
    : takeProfit3 - entry;

  const riskPercent = entry > 0 ? (riskAmount / entry) * 100 : 0;
  const reward1Percent = entry > 0 ? (reward1Amount / entry) * 100 : 0;
  const reward2Percent = entry > 0 ? (reward2Amount / entry) * 100 : 0;
  const reward3Percent = entry > 0 ? (reward3Amount / entry) * 100 : 0;

  const rr1 = riskAmount > 0 ? reward1Amount / riskAmount : 0;
  const rr2 = riskAmount > 0 ? reward2Amount / riskAmount : 0;
  const rr3 = riskAmount > 0 ? reward3Amount / riskAmount : 0;

  return {
    signal: sig.signal,
    entry,
    stopLoss,
    takeProfit1,
    takeProfit2,
    takeProfit3,
    riskAmount: Math.abs(riskAmount),
    reward1Amount: Math.abs(reward1Amount),
    reward2Amount: Math.abs(reward2Amount),
    reward3Amount: Math.abs(reward3Amount),
    riskPercent,
    reward1Percent,
    reward2Percent,
    reward3Percent,
    rr1,
    rr2,
    rr3,
    confidence: sig.confidence,
    score: sig.confluenceScore,
    grade: sig.grade,
  };
}
