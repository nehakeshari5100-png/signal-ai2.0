import type { ConfluenceOutput } from "@/lib/confluence/types";
import type { SignalAction, SignalOutput, SignalResult } from "./types";
import type { TVInterval } from "@/lib/tradingview/types";
import { isScalpInterval } from "@/lib/analysis/timeframe";

function getSignalAndGrade(score: number): { signal: SignalAction; grade: SignalOutput["grade"] } {
  if (score >= 90) return { signal: "BUY", grade: "Strong Buy" };
  if (score >= 80) return { signal: "BUY", grade: "Buy" };
  if (score >= 60) return { signal: "WAIT", grade: "Wait" };
  if (score >= 40) return { signal: "SELL", grade: "Sell" };
  return { signal: "SELL", grade: "Strong Sell" };
}

function generateReasons(confluence: ConfluenceOutput): string[] {
  const comps = confluence.components;
  return [
    comps.trend.reasoning,
    comps.marketStructure.reasoning,
    comps.ema.reasoning,
    comps.rsi.reasoning,
    comps.volume.reasoning,
    comps.momentum.reasoning,
  ];
}

function generateSummary(grade: string, score: number, confidence: string): string {
  const summaries: Record<string, string> = {
    "Strong Buy": `Strong buy signal (${score}/100). All key indicators align bullishly with ${confidence} confidence. Favorable entry with clear risk levels.`,
    "Buy": `Buy signal (${score}/100). Most indicators supportive with ${confidence} confidence. Manage risk with defined stop levels.`,
    "Wait": `Wait (${score}/100). Mixed signals with ${confidence} confidence. No clear directional edge — wait for confirmation.`,
    "Sell": `Sell signal (${score}/100). Most indicators bearish with ${confidence} confidence. Consider reducing or hedging exposure.`,
    "Strong Sell": `Strong sell signal (${score}/100). Multiple indicators confirm bearish structure with ${confidence} confidence. Defensive positioning advised.`,
  };
  return summaries[grade] || `Signal grade ${grade} (${score}/100) with ${confidence} confidence.`;
}

function validateRiskReward(
  signal: SignalAction,
  levels: { entry: number; stopLoss: number; takeProfit1: number; takeProfit2: number },
  minRR = 1.5,
): string | null {
  if (signal !== "BUY" && signal !== "SELL") return null;
  if (levels.entry <= 0 || levels.stopLoss <= 0) return "Invalid levels for R:R check";

  if (signal === "BUY") {
    const risk = levels.entry - levels.stopLoss;
    const reward1 = levels.takeProfit1 - levels.entry;
    const reward2 = levels.takeProfit2 - levels.entry;
    if (risk <= 0) return "SL must be below entry for BUY";
    const rr1 = reward1 > 0 ? reward1 / risk : 0;
    if (rr1 < minRR && reward2 <= 0) return `R:R too low (1:${rr1.toFixed(1)}) for BUY — need ≥1:${minRR}`;
  }

  if (signal === "SELL") {
    const risk = levels.stopLoss - levels.entry;
    const reward1 = levels.entry - levels.takeProfit1;
    const reward2 = levels.entry - levels.takeProfit2;
    if (risk <= 0) return "SL must be above entry for SELL";
    const rr1 = reward1 > 0 ? reward1 / risk : 0;
    if (rr1 < minRR && reward2 <= 0) return `R:R too low (1:${rr1.toFixed(1)}) for SELL — need ≥1:${minRR}`;
  }

  return null;
}

export function generateSignal(confluence: ConfluenceOutput, interval?: TVInterval): SignalResult {
  const { confidence, confluenceScore: score, levels } = confluence;
  const scalp = interval ? isScalpInterval(interval) : false;

  // ── Scalp intervals require higher conviction ──
  if (confidence === "low" || score < 60) {
    return {
      data: {
        coinId: confluence.coinId,
        symbol: confluence.symbol,
        name: confluence.name,
        price: confluence.price,
        timestamp: Date.now(),
        signal: "WAIT",
        grade: "Wait",
        confidence,
        confluenceScore: score,
        levels,
        atrPercent: confluence.atrPercent,
        marketCondition: confluence.marketCondition,
        reasons: generateReasons(confluence),
        summary: `Wait (${score}/100). ${confidence} confidence — score below 60 threshold.`,
      },
      error: null,
    };
  }

  const { signal, grade } = getSignalAndGrade(score);

  const rrError = validateRiskReward(signal, levels, scalp ? 2.0 : 1.5);
  if (rrError) {
    console.warn(`[SIGNAL] R:R validation failed for ${confluence.coinId}: ${rrError}`);
    return {
      data: {
        coinId: confluence.coinId,
        symbol: confluence.symbol,
        name: confluence.name,
        price: confluence.price,
        timestamp: Date.now(),
        signal: "WAIT",
        grade: "Wait",
        confidence,
        confluenceScore: score,
        levels,
        atrPercent: confluence.atrPercent,
        marketCondition: confluence.marketCondition,
        reasons: generateReasons(confluence),
        summary: `Wait (${score}/100). ${rrError}`,
      },
      error: null,
    };
  }

  return {
    data: {
      coinId: confluence.coinId,
      symbol: confluence.symbol,
      name: confluence.name,
      price: confluence.price,
      timestamp: Date.now(),
      signal,
      grade,
      confidence,
      confluenceScore: score,
      levels,
      atrPercent: confluence.atrPercent,
      marketCondition: confluence.marketCondition,
      reasons: generateReasons(confluence),
      summary: generateSummary(grade, score, confidence),
    },
    error: null,
  };
}
