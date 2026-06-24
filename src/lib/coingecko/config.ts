import type { CoinGeckoConfig } from "./types";

const DEFAULT_CONFIG: CoinGeckoConfig = {
  baseUrl: "https://api.coingecko.com/api/v3",
  timeout: 10_000,
  cacheTtl: 60_000,
  maxRetries: 3,
  rateLimitPerMinute: 30,
};

export function getCoinGeckoConfig(): CoinGeckoConfig {
  const apiKey = process.env.COINGECKO_API_KEY || process.env.NEXT_PUBLIC_COINGECKO_API_KEY || "";
  return {
    ...DEFAULT_CONFIG,
    apiKey: apiKey || undefined,
    baseUrl: process.env.COINGECKO_BASE_URL || DEFAULT_CONFIG.baseUrl,
    timeout: Number(process.env.COINGECKO_TIMEOUT) || DEFAULT_CONFIG.timeout,
  };
}

export function hasApiKey(): boolean {
  return !!getCoinGeckoConfig().apiKey;
}
