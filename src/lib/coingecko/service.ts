import { fetchCoinGecko } from "./client";
import type {
  CoinListItem,
  OHLCData,
  TrendingResponse,
  TimeRange,
  MarketDataResult,
} from "./types";

const COIN_ID_RE = /^[a-zA-Z0-9-]+$/;

function sanitizeCoinId(coinId: string): string {
  if (!COIN_ID_RE.test(coinId)) {
    throw new Error(`Invalid coin ID: ${coinId}`);
  }
  return coinId;
}

function validateOHLC(data: unknown): data is number[][] {
  return Array.isArray(data) && data.every(
    (row) => Array.isArray(row) && row.length >= 5 && row.every((n) => typeof n === "number"),
  );
}

export async function getTopCoins(
  limit = 20,
  currency = "usd",
): Promise<MarketDataResult<CoinListItem[]>> {
  const { data, error } = await fetchCoinGecko<CoinListItem[]>("/coins/markets", {
    vs_currency: currency,
    order: "market_cap_desc",
    per_page: Math.min(limit, 250),
    page: 1,
    sparkline: true,
    price_change_percentage: "24h,7d",
  });
  if (error || !data) return { data: null, error, stale: false } as MarketDataResult<CoinListItem[]>;
  return { data, error: null, stale: false };
}

export async function getCoinPrice(
  coinId: string,
  currency = "usd",
): Promise<MarketDataResult<{ usd: number; usd_24h_change: number }>> {
  const safeId = sanitizeCoinId(coinId);
  const { data, error } = await fetchCoinGecko<Record<string, { usd: number; usd_24h_change: number }>>(
    "/simple/price",
    { ids: safeId, vs_currencies: currency, include_24hr_change: true },
  );
  if (error || !data) return { data: null, error, stale: false } as MarketDataResult<{ usd: number; usd_24h_change: number }>;
  const coin = data[safeId];
  if (!coin) return { data: null, error: { code: "INVALID_COIN", message: `Unknown coin: ${safeId}` }, stale: false };
  return { data: coin, error: null, stale: false };
}

export async function getCoinMarketData(
  coinId: string,
  currency = "usd",
): Promise<
  MarketDataResult<{
    price: number;
    change_24h: number;
    volume: number;
    market_cap: number;
  }>
> {
  const safeId = sanitizeCoinId(coinId);
  const { data, error } = await fetchCoinGecko<CoinListItem[]>("/coins/markets", {
    vs_currency: currency,
    ids: safeId,
    price_change_percentage: "24h",
  });
  if (error || !data) return { data: null, error, stale: false } as MarketDataResult<{
    price: number;
    change_24h: number;
    volume: number;
    market_cap: number;
  }>;
  const coin = data[0];
  if (!coin) return { data: null, error: { code: "INVALID_COIN", message: `Unknown coin: ${safeId}` }, stale: false };
  return {
    data: {
      price: coin.current_price,
      change_24h: coin.price_change_percentage_24h,
      volume: coin.total_volume,
      market_cap: coin.market_cap,
    },
    error: null,
    stale: false,
  };
}

export async function getOHLC(
  coinId: string,
  days: TimeRange = "7",
  currency = "usd",
): Promise<MarketDataResult<OHLCData[]>> {
  const safeId = sanitizeCoinId(coinId);
  const { data, error } = await fetchCoinGecko<unknown>("/coins/" + safeId + "/ohlc", {
    vs_currency: currency,
    days,
  });
  if (error || !data) return { data: null, error, stale: false } as MarketDataResult<OHLCData[]>;
  if (!validateOHLC(data)) return { data: null, error: { code: "BROKEN_RESPONSE", message: "Invalid OHLC format" }, stale: false };
  const ohlc: OHLCData[] = data.map(([timestamp, open, high, low, close]) => ({
    timestamp,
    open,
    high,
    low,
    close,
  }));
  return { data: ohlc, error: null, stale: false };
}

export async function getTrending(): Promise<MarketDataResult<TrendingResponse>> {
  const { data, error } = await fetchCoinGecko<TrendingResponse>("/search/trending");
  if (error || !data) return { data: null, error, stale: false } as MarketDataResult<TrendingResponse>;
  return { data, error: null, stale: false };
}

export async function getCoinChart(
  coinId: string,
  days: TimeRange = "7",
  currency = "usd",
): Promise<MarketDataResult<{ prices: [number, number][] }>> {
  const safeId = sanitizeCoinId(coinId);
  const { data, error } = await fetchCoinGecko<{ prices: [number, number][] }>(
    "/coins/" + safeId + "/market_chart",
    { vs_currency: currency, days },
  );
  if (error || !data) return { data: null, error, stale: false } as MarketDataResult<{ prices: [number, number][] }>;
  return { data, error: null, stale: false };
}

export async function searchCoins(
  query: string,
): Promise<MarketDataResult<{ id: string; name: string; symbol: string; market_cap_rank: number | null }[]>> {
  const { data, error } = await fetchCoinGecko<{ coins: { id: string; name: string; symbol: string; market_cap_rank: number | null }[] }>(
    "/search",
    { query },
  );
  if (error || !data) return { data: null, error, stale: false } as MarketDataResult<{ id: string; name: string; symbol: string; market_cap_rank: number | null }[]>;
  return { data: data.coins, error: null, stale: false };
}
