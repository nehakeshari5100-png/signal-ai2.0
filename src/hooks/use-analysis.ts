import { useState, useRef, useCallback } from "react";
import type { AnalysisSnapshot } from "@/lib/analysis/types";
import type { TVInterval } from "@/lib/tradingview/types";
import { intervalToDays } from "@/lib/analysis/timeframe";
import { generateSignal } from "@/lib/signal/engine";
import type { ConfluenceOutput } from "@/lib/confluence/types";

function getApiKey(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("CG_API_KEY") || "";
}

const TIMEOUT_MS = 30000;

function createFallbackSnapshot(coinId: string, interval: TVInterval, message: string): AnalysisSnapshot {
  const fallbackConfluence: ConfluenceOutput = {
    coinId,
    symbol: coinId.toUpperCase(),
    name: coinId,
    price: 0,
    timestamp: Date.now(),
    confluenceScore: 0,
    confidence: "low",
    grade: "C",
    levels: { entry: 0, stopLoss: 0, takeProfit1: 0, takeProfit2: 0, takeProfit3: 0 },
    atrPercent: 0,
    marketCondition: "Unknown",
    components: {
      trend: { score: 0, max: 25, reasoning: "No data" },
      marketStructure: { score: 0, max: 25, reasoning: "No data" },
      ema: { score: 0, max: 15, reasoning: "No data" },
      rsi: { score: 0, max: 10, reasoning: "No data" },
      volume: { score: 0, max: 15, reasoning: "No data" },
      momentum: { score: 0, max: 10, reasoning: "No data" },
    },
    reasoning: message,
  };
  const signalResult = generateSignal(fallbackConfluence, interval);
  return {
    coinId,
    symbol: fallbackConfluence.symbol,
    name: fallbackConfluence.name,
    interval,
    days: intervalToDays(interval),
    price: 0,
    confluence: fallbackConfluence,
    signal: signalResult.data!,
    analyzedAt: Date.now(),
  };
}

export function useAnalysis() {
  const [snapshot, setSnapshot] = useState<AnalysisSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const analyze = useCallback(async (coinId: string, interval: TVInterval) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const requestId = ++requestIdRef.current;
    const days = intervalToDays(interval);

    setLoading(true);

    try {
      console.log(`[ANALYZE] Starting: coin=${coinId} interval=${interval} days=${days}`);
      const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

      const params = new URLSearchParams({ coinId, days });
      const key = getApiKey();
      if (key) params.set("key", key);

      const res = await fetch(`/api/confluence?${params}`, { signal: controller.signal });
      clearTimeout(timeout);

      if (requestId !== requestIdRef.current) return;

      const json = await res.json();
      console.log(`[ANALYZE] Response: status=${json.status} coinId=${json.data?.coinId} price=$${json.data?.price}`);

      if (requestId !== requestIdRef.current) return;

      if (json.status === "success" && json.data && json.data.coinId === coinId) {
        console.log(`[ANALYZE] Computing signal for ${coinId} at interval=${interval}`);
        const signalResult = generateSignal(json.data, interval);
        if (signalResult.data) {
          const newSnapshot: AnalysisSnapshot = {
            coinId,
            symbol: json.data.symbol,
            name: json.data.name,
            interval,
            days,
            price: json.data.price,
            confluence: json.data,
            signal: signalResult.data,
            analyzedAt: Date.now(),
          };
          console.log(`[ANALYZE] Snapshot created: symbol=${newSnapshot.symbol} interval=${newSnapshot.interval} signal=${newSnapshot.signal.signal} price=$${newSnapshot.price}`);
          setSnapshot(newSnapshot);
        } else {
          console.warn(`[ANALYZE] Signal generation returned null for ${coinId}`);
          setSnapshot(createFallbackSnapshot(coinId, interval, "Signal generation failed"));
        }
      } else {
        console.warn(`[ANALYZE] Data mismatch: expected coinId=${coinId}, got ${json.data?.coinId}`);
        setSnapshot(createFallbackSnapshot(coinId, interval, json.error || "Data mismatch"));
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      if (err instanceof DOMException && err.name === "AbortError") {
        console.warn(`[ANALYZE] Timeout after ${TIMEOUT_MS}ms for ${coinId}`);
        setSnapshot(createFallbackSnapshot(coinId, interval, "Analysis timed out"));
        return;
      }
      console.error(`[ANALYZE] Network error for ${coinId}:`, err);
      setSnapshot(createFallbackSnapshot(coinId, interval, "Network error"));
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  return { snapshot, loading, analyze };
}
