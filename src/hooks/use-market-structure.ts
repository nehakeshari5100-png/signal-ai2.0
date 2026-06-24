"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { MarketStructureOutput } from "@/lib/market-structure/types";

function getApiKey(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return localStorage.getItem("CG_API_KEY") || undefined;
}

export function useMarketStructure(coinId: string | null) {
  const [result, setResult] = useState<{ data: MarketStructureOutput | null; error: string | null; loading: boolean }>({
    data: null, error: null, loading: false,
  });
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    if (!coinId) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setResult({ data: null, error: null, loading: true });

    try {
      const params = new URLSearchParams({ coinId });
      const key = getApiKey();
      if (key) params.set("key", key);

      const res = await fetch(`/api/market-structure?${params}`, { signal: controller.signal });
      const json = await res.json();

      if (json.status === "success" && json.data) {
        setResult({ data: json.data, error: null, loading: false });
      } else {
        setResult({ data: null, error: json.error || "Analysis failed", loading: false });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setResult({ data: null, error: "Network error", loading: false });
    }
  }, [coinId]);

  useEffect(() => {
    refresh();
    return () => abortRef.current?.abort();
  }, [refresh]);

  return { ...result, refresh };
}
