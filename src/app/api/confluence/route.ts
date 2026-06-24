import { NextResponse } from "next/server";
import { fetchCoinGecko, setClientApiKey } from "@/lib/coingecko/client";
import { calculateConfluence, createFallbackConfluence } from "@/lib/confluence";
import { analyzeMarketStructure } from "@/lib/market-structure";
import { calculateIndicators } from "@/lib/indicators";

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

  console.log(`[API/CONFLUENCE] ${coinId} — OHLC: ${ohlc?.length || 0} candles`);

  if (error || !ohlc) {
    console.log(`[API/CONFLUENCE] OHLC FAIL: ${coinId} — ${error?.message}`);
    return NextResponse.json({
      data: createFallbackConfluence(coinId, meta.symbol, meta.name, 0, "Market data unavailable. Please check your API key or try again later."),
      status: "success",
    });
  }

  const candles = ohlc.map(([timestamp, open, high, low, close]) => ({
    timestamp, open, high, low, close,
  }));
  const price = candles[candles.length - 1]?.close || 0;

  // ── Fetch current live price from CoinGecko ──
  let currentPrice: number | undefined;
  const { data: priceData } = await fetchCoinGecko<Record<string, { usd: number }>>(
    `/simple/price`,
    { ids: coinId, vs_currencies: "usd" },
  );
  if (priceData && priceData[coinId]?.usd > 0) {
    currentPrice = priceData[coinId].usd;
    console.log(`[API/CONFLUENCE] ${coinId} — currentPrice=$${currentPrice} (OHLC lastClose=$${price})`);
  } else {
    console.log(`[API/CONFLUENCE] ${coinId} — currentPrice unavailable, using OHLC lastClose=$${price}`);
  }

  const msResult = analyzeMarketStructure(candles, coinId, meta.symbol, meta.name);
  console.log(`[API/CONFLUENCE] MS: ${msResult.error ? "FAIL " + msResult.error.message : "OK score=" + msResult.data?.score}`);
  if (msResult.error || !msResult.data) {
    return NextResponse.json({
      data: createFallbackConfluence(coinId, meta.symbol, meta.name, price, "Market structure analysis unavailable. Using default neutral scores."),
      status: "success",
    });
  }

  const indResult = calculateIndicators(candles, coinId, meta.symbol, meta.name);
  console.log(`[API/CONFLUENCE] IND: ${indResult.error ? "FAIL " + indResult.error.message : "OK"}`);
  if (indResult.error || !indResult.data) {
    return NextResponse.json({
      data: createFallbackConfluence(coinId, meta.symbol, meta.name, price, "Technical indicators unavailable (insufficient data). Using default neutral scores."),
      status: "success",
    });
  }

  console.log(`[API/CONFLUENCE] Computing levels — MS price=$${msResult.data.price} (coinId=${msResult.data.coinId}) IND atrPct=${indResult.data.atr.percent}% (coinId=${indResult.data.coinId})`);

  const result = calculateConfluence(msResult.data, indResult.data, currentPrice);
  console.log(`[API/CONFLUENCE] Result: price=$${result.data?.price} score=${result.data?.confluenceScore} grade=${result.data?.grade} levels={entry=$${result.data?.levels?.entry}, sl=$${result.data?.levels?.stopLoss}, tp1=$${result.data?.levels?.takeProfit1}, tp2=$${result.data?.levels?.takeProfit2}}`);

  if (result.error) {
    console.error(`[API/CONFLUENCE] Engine error: ${result.error.code} — ${result.error.message}`);
    return NextResponse.json({
      data: createFallbackConfluence(coinId, meta.symbol, meta.name, price, result.error.message),
      status: "success",
    });
  }

  return NextResponse.json({ data: result.data, status: "success" });
}
