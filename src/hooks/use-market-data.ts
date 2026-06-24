"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { CoinListItem, OHLCData, MarketDataResult, TimeRange } from "@/lib/coingecko/types";

const BASE = "/api/coingecko";

function getApiKey(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const key = localStorage.getItem("CG_API_KEY");
  return key || undefined;
}

async function proxyFetch<T>(
  path: string,
  params?: Record<string, string | number | boolean>,
  signal?: AbortSignal,
): Promise<MarketDataResult<T>> {
  const searchParams = new URLSearchParams();
  searchParams.set("path", path.startsWith("/") ? path : "/" + path);
  if (params) searchParams.set("params", JSON.stringify(params));
  const apiKey = getApiKey();
  if (apiKey) searchParams.set("key", apiKey);

  try {
    const res = await fetch(`${BASE}?${searchParams}`, { signal });
    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: "Request failed" }));
      return {
        data: null,
        error: { code: "BROKEN_RESPONSE", message: body.error || `HTTP ${res.status}` },
        stale: false,
      };
    }
    const json = await res.json();
    return { data: json.data as T, error: null, stale: false };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return { data: null, error: { code: "CANCELLED", message: "Request cancelled" }, stale: false };
    }
    return { data: null, error: { code: "NETWORK", message: "Failed to reach server" }, stale: false };
  }
}

export function useTopCoins(limit = 20) {
  const [result, setResult] = useState<MarketDataResult<CoinListItem[]>>({ data: null, error: null, stale: false });
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const r = await proxyFetch<CoinListItem[]>("/coins/markets", {
      vs_currency: "usd",
      order: "market_cap_desc",
      per_page: limit,
      page: 1,
      sparkline: true,
      price_change_percentage: "24h,7d",
    }, controller.signal);
    setResult(r);
  }, [limit]);

  useEffect(() => { refresh(); return () => abortRef.current?.abort(); }, [refresh]);
  return { ...result, refresh };
}

export function useCoinPrice(coinId: string | null) {
  const [result, setResult] = useState<MarketDataResult<{ usd: number; usd_24h_change: number }>>({
    data: null, error: null, stale: false,
  });
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    if (!coinId) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const r = await proxyFetch<Record<string, { usd: number; usd_24h_change: number }>>("/simple/price", {
      ids: coinId,
      vs_currencies: "usd",
      include_24hr_change: true,
    }, controller.signal);
    setResult({
      data: r.data?.[coinId] ?? null,
      error: r.data && !r.data[coinId] ? { code: "INVALID_COIN", message: `Unknown coin: ${coinId}` } : r.error,
      stale: false,
    });
  }, [coinId]);

  useEffect(() => { refresh(); return () => abortRef.current?.abort(); }, [refresh]);
  return { ...result, refresh };
}

export function useOHLC(coinId: string | null, days: TimeRange = "7") {
  const [result, setResult] = useState<MarketDataResult<OHLCData[]>>({ data: null, error: null, stale: false });
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    if (!coinId) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const r = await proxyFetch<number[][]>(`/coins/${coinId}/ohlc`, { vs_currency: "usd", days }, controller.signal);
    if (r.data) {
      const ohlc = r.data.map(([ts, o, h, l, c]: number[]) => ({ timestamp: ts, open: o, high: h, low: l, close: c }));
      setResult({ data: ohlc, error: null, stale: false });
    } else {
      setResult({ data: null, error: r.error, stale: false });
    }
  }, [coinId, days]);

  useEffect(() => { refresh(); return () => abortRef.current?.abort(); }, [refresh]);
  return { ...result, refresh };
}

export function useTrending() {
  const [result, setResult] = useState<MarketDataResult<{ id: string; name: string; symbol: string; thumb: string; price: string; market_cap_rank: number | null }[]>>({
    data: null, error: null, stale: false,
  });
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const r = await proxyFetch<{ coins: { item: { id: string; name: string; symbol: string; thumb: string; data: { price: string }; market_cap_rank: number | null } }[] }>("/search/trending", undefined, controller.signal);
    if (r.data) {
      const mapped = r.data.coins.map((c) => ({
        id: c.item.id,
        name: c.item.name,
        symbol: c.item.symbol,
        thumb: c.item.thumb,
        price: c.item.data.price,
        market_cap_rank: c.item.market_cap_rank,
      }));
      setResult({ data: mapped, error: null, stale: false });
    } else {
      setResult({ data: null, error: r.error, stale: false });
    }
  }, []);

  useEffect(() => { refresh(); return () => abortRef.current?.abort(); }, [refresh]);
  return { ...result, refresh };
}

export function useCoinMarketData(coinId: string | null) {
  const [result, setResult] = useState<MarketDataResult<{ price: number; change_24h: number; volume: number; market_cap: number }>>({
    data: null, error: null, stale: false,
  });
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    if (!coinId) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const r = await proxyFetch<CoinListItem[]>("/coins/markets", {
      vs_currency: "usd",
      ids: coinId,
      price_change_percentage: "24h",
    }, controller.signal);
    if (r.data && r.data[0]) {
      const coin = r.data[0];
      setResult({ data: { price: coin.current_price, change_24h: coin.price_change_percentage_24h, volume: coin.total_volume, market_cap: coin.market_cap }, error: null, stale: false });
    } else {
      setResult({ data: null, error: r.error || { code: "INVALID_COIN", message: `Unknown coin: ${coinId}` }, stale: false });
    }
  }, [coinId]);

  useEffect(() => { refresh(); return () => abortRef.current?.abort(); }, [refresh]);
  return { ...result, refresh };
}

export function useMarketData(limit = 20) {
  return useTopCoins(limit);
}
