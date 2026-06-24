import { getCoinGeckoConfig } from "./config";
import type { CacheEntry, CoinGeckoError, MarketDataError } from "./types";

const cache = new Map<string, CacheEntry<unknown>>();
const MAX_CACHE_SIZE = 500;
let requestTimestamps: number[] = [];

let ephemeralApiKey: string | null = null;

export function setClientApiKey(key: string) {
  ephemeralApiKey = key;
}

function getConfig() {
  return getCoinGeckoConfig();
}

function getEffectiveKey(): string | undefined {
  return ephemeralApiKey || getConfig().apiKey;
}

function enforceCacheLimit() {
  if (cache.size > MAX_CACHE_SIZE) {
    const entries = [...cache.entries()];
    const toDelete = entries.slice(0, entries.length - MAX_CACHE_SIZE);
    toDelete.forEach(([key]) => cache.delete(key));
  }
}

function isRateLimited(): boolean {
  const config = getConfig();
  const now = Date.now();
  requestTimestamps = requestTimestamps.filter((t) => now - t < 60_000);
  return requestTimestamps.length >= config.rateLimitPerMinute;
}

function getFromCache<T>(key: string): { data: T } | null {
  const entry = cache.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return { data: entry.data };
}

function setCache<T>(key: string, data: T): void {
  const config = getConfig();
  cache.set(key, { data, expiresAt: Date.now() + config.cacheTtl });
  enforceCacheLimit();
}

function buildUrl(path: string, params?: Record<string, string | number | boolean>): string {
  const config = getConfig();
  const url = new URL(`${config.baseUrl}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
  }
  const key = getEffectiveKey();
  if (key) {
    url.searchParams.set("x_cg_demo_api_key", key);
  }
  return url.toString();
}

function classifyError(status: number, body: string): MarketDataError {
  try {
    const cgError = JSON.parse(body) as CoinGeckoError;
    if (cgError.status?.error_code === 429) {
      return { code: "RATE_LIMITED", message: cgError.status.error_message || "Rate limited", retryAfter: 60 };
    }
  } catch {
    // non-JSON error body
  }
  if (status === 429) return { code: "RATE_LIMITED", message: "Rate limited", retryAfter: 60 };
  if (status === 401 || status === 403) return { code: "UNAUTHORIZED", message: "Unauthorized" };
  if (status === 404) return { code: "NOT_FOUND", message: "Resource not found" };
  return { code: "BROKEN_RESPONSE", message: `HTTP ${status}` };
}

export async function fetchCoinGecko<T>(
  path: string,
  params?: Record<string, string | number | boolean>,
): Promise<{ data: T | null; error: MarketDataError | null }> {
  const cacheKey = `${ephemeralApiKey || "system"}:${path}?${JSON.stringify(params)}`;
  const cached = getFromCache<T>(cacheKey);
  if (cached) return { data: cached.data, error: null };

  if (isRateLimited()) {
    return { data: null, error: { code: "RATE_LIMITED", message: "Rate limit exceeded", retryAfter: 30 } };
  }

  const config = getConfig();
  let lastError: MarketDataError | null = null;

  for (let attempt = 0; attempt < config.maxRetries; attempt++) {
    if (attempt > 0) {
      const backoff = Math.min(1000 * Math.pow(2, attempt), 10_000);
      await new Promise((r) => setTimeout(r, backoff));
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), config.timeout);

      const url = buildUrl(path, params);
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      requestTimestamps.push(Date.now());

      if (!response.ok) {
        const body = await response.text();
        lastError = classifyError(response.status, body);

        if (response.status === 429) {
          const retryAfter = parseInt(response.headers.get("retry-after") || "30", 10);
          lastError.retryAfter = retryAfter;
          await new Promise((r) => setTimeout(r, retryAfter * 1000));
          continue;
        }
        if (response.status >= 500) continue;
        return { data: null, error: lastError };
      }

      const data = (await response.json()) as T;
      setCache(cacheKey, data);
      return { data, error: null };
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        lastError = { code: "TIMEOUT", message: "Request timed out" };
      } else {
        lastError = { code: "NETWORK", message: "Network request failed" };
      }
    }
  }

  return { data: null, error: lastError };
}
