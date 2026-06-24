import { NextResponse } from "next/server";
import { fetchCoinGecko, setClientApiKey } from "@/lib/coingecko/client";
import { calculateConfluence, createFallbackConfluence } from "@/lib/confluence";
import { analyzeMarketStructure } from "@/lib/market-structure";
import { calculateIndicators } from "@/lib/indicators";
import { generateSignal } from "@/lib/signal";

const COIN_META: Record<string, { symbol: string; name: string }> = {
  bitcoin: { symbol: "BTC", name: "Bitcoin" },
  ethereum: { symbol: "ETH", name: "Ethereum" },
  solana: { symbol: "SOL", name: "Solana" },
  ripple: { symbol: "XRP", name: "XRP" },
  dogecoin: { symbol: "DOGE", name: "Dogecoin" },
  cardano: { symbol: "ADA", name: "Cardano" },
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const coinId = searchParams.get("coinId") || "bitcoin";
  const days = searchParams.get("days") || "90";
  const clientKey = searchParams.get("key");

  if (clientKey) setClientApiKey(clientKey);

  const meta = COIN_META[coinId] || { symbol: coinId.toUpperCase(), name: coinId };

  const { data: ohlc, error } = await fetchCoinGecko<number[][]>(
    `/coins/${coinId}/ohlc`,
    { vs_currency: "usd", days },
  );

  console.log(`[API/SIGNAL] ${coinId} — OHLC: ${ohlc?.length || 0} candles`);

  if (error || !ohlc) {
    console.log(`[API/SIGNAL] OHLC FAIL: ${coinId} — ${error?.message}`);
    const fallback = createFallbackConfluence(coinId, meta.symbol, meta.name, 0, "Market data unavailable");
    const signal = generateSignal(fallback);
    return NextResponse.json({ data: signal.data, status: "success" });
  }

  const candles = ohlc.map(([timestamp, open, high, low, close]) => ({
    timestamp, open, high, low, close,
  }));
  const lastClose = candles[candles.length - 1]?.close || 0;

  const { data: currentPrice } = await fetchCoinGecko<Record<string, { usd: number }>>(
    `/simple/price`,
    { ids: coinId, vs_currencies: "usd" },
  );
  const price = currentPrice?.[coinId]?.usd || lastClose;

  const msResult = analyzeMarketStructure(candles, coinId, meta.symbol, meta.name);
  console.log(`[API/SIGNAL] MS: ${msResult.error ? "FAIL" : "OK"}`);
  if (msResult.error || !msResult.data) {
    const fallback = createFallbackConfluence(coinId, meta.symbol, meta.name, price, "Market structure unavailable");
    const signal = generateSignal(fallback);
    return NextResponse.json({ data: signal.data, status: "success" });
  }

  const indResult = calculateIndicators(candles, coinId, meta.symbol, meta.name);
  console.log(`[API/SIGNAL] IND: ${indResult.error ? "FAIL" : "OK"}`);
  if (indResult.error || !indResult.data) {
    const fallback = createFallbackConfluence(coinId, meta.symbol, meta.name, price, "Indicators unavailable");
    const signal = generateSignal(fallback);
    return NextResponse.json({ data: signal.data, status: "success" });
  }

  const confluenceResult = calculateConfluence(msResult.data, indResult.data, price);
  console.log(`[API/SIGNAL] CONFL: ${confluenceResult.error ? "FAIL" : "OK score=" + confluenceResult.data?.confluenceScore}`);
  if (confluenceResult.error || !confluenceResult.data) {
    const fallback = createFallbackConfluence(coinId, meta.symbol, meta.name, price, confluenceResult.error.message);
    const signal = generateSignal(fallback);
    return NextResponse.json({ data: signal.data, status: "success" });
  }

  const signalResult = generateSignal(confluenceResult.data);

  if (signalResult.error || !signalResult.data) {
    const fallback = createFallbackConfluence(coinId, meta.symbol, meta.name, price, "Signal generation failed");
    const signal = generateSignal(fallback);
    return NextResponse.json({ data: signal.data, status: "success" });
  }

  console.log(`[API/SIGNAL] Result: ${signalResult.data?.signal} grade=${signalResult.data?.grade} score=${signalResult.data?.confluenceScore}`);
  return NextResponse.json({ data: signalResult.data, status: "success" });
}
