import type { TVInterval } from "./types";

export interface TVSymbolMap {
  coinId: string;
  symbol: string;
  name: string;
  tvSymbol: string;
}

const DEFAULT_COINS: TVSymbolMap[] = [
  { coinId: "bitcoin", symbol: "BTC", name: "Bitcoin", tvSymbol: "BINANCE:BTCUSDT" },
  { coinId: "ethereum", symbol: "ETH", name: "Ethereum", tvSymbol: "BINANCE:ETHUSDT" },
  { coinId: "solana", symbol: "SOL", name: "Solana", tvSymbol: "BINANCE:SOLUSDT" },
  { coinId: "ripple", symbol: "XRP", name: "XRP", tvSymbol: "BINANCE:XRPUSDT" },
  { coinId: "dogecoin", symbol: "DOGE", name: "Dogecoin", tvSymbol: "BINANCE:DOGEUSDT" },
  { coinId: "cardano", symbol: "ADA", name: "Cardano", tvSymbol: "BINANCE:ADAUSDT" },
];

const coinIdToTv = new Map(DEFAULT_COINS.map((c) => [c.coinId, c.tvSymbol]));
const symbolToTv = new Map(DEFAULT_COINS.map((c) => [c.symbol.toLowerCase(), c.tvSymbol]));
const nameToTv = new Map(DEFAULT_COINS.map((c) => [c.name.toLowerCase(), c.tvSymbol]));

export function getTvSymbol(coinIdOrSymbol: string): string {
  if (coinIdOrSymbol.includes(":")) return coinIdOrSymbol.toUpperCase();
  const key = coinIdOrSymbol.toLowerCase();
  return (
    coinIdToTv.get(key) ||
    symbolToTv.get(key) ||
    nameToTv.get(key) ||
    `BINANCE:${key.toUpperCase()}USDT`
  );
}

export function searchTvSymbols(query: string): TVSymbolMap[] {
  const q = query.toLowerCase();
  return DEFAULT_COINS.filter(
    (c) =>
      c.coinId.includes(q) ||
      c.symbol.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q),
  );
}

export function getDefaultCoins(): TVSymbolMap[] {
  return DEFAULT_COINS;
}

export interface TimeframeOption {
  label: string;
  value: TVInterval;
}

export const TIMEFRAMES: TimeframeOption[] = [
  { label: "1m", value: "1" },
  { label: "5m", value: "5" },
  { label: "15m", value: "15" },
  { label: "1H", value: "60" },
  { label: "4H", value: "240" },
  { label: "1D", value: "1D" },
];
