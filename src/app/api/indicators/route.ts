import { NextResponse } from "next/server";
import { fetchCoinGecko, setClientApiKey } from "@/lib/coingecko/client";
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

  console.log(`[API/INDICATORS] ${coinId} — OHLC fetched: ${ohlc?.length || 0} candles, error=${error?.code || "none"}`);

  if (error || !ohlc) {
    return NextResponse.json(
      { error: error?.message || "Failed to fetch OHLC data", status: "error" },
      { status: 500 },
    );
  }

  const candles = ohlc.map(([timestamp, open, high, low, close]) => ({
    timestamp, open, high, low, close,
  }));

  const result = calculateIndicators(candles, coinId, meta.symbol, meta.name);

  if (result.error) {
    return NextResponse.json(
      { error: result.error.message, status: "error" },
      { status: 400 },
    );
  }

  return NextResponse.json({ data: result.data, status: "success" });
}
