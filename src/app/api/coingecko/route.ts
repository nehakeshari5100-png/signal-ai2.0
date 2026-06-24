import { NextResponse } from "next/server";
import { fetchCoinGecko, setClientApiKey } from "@/lib/coingecko/client";
import { hasApiKey } from "@/lib/coingecko/config";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path");
  const paramsJson = searchParams.get("params");
  const clientKey = searchParams.get("key");

  if (!path) {
    return NextResponse.json(
      { error: "Missing 'path' query parameter", status: "error" },
      { status: 400 },
    );
  }

  const params = paramsJson ? JSON.parse(paramsJson) : undefined;

  if (clientKey) {
    setClientApiKey(clientKey);
  }

  const { data, error } = await fetchCoinGecko<unknown>(path, params);
  if (error) {
    const status =
      error.code === "RATE_LIMITED" ? 429 :
      error.code === "UNAUTHORIZED" ? 401 :
      error.code === "NOT_FOUND" ? 404 :
      error.code === "TIMEOUT" ? 504 : 500;

    return NextResponse.json(
      { error: error.message, code: error.code, status: "error" },
      { status, headers: error.retryAfter ? { "Retry-After": String(error.retryAfter) } : undefined },
    );
  }

  return NextResponse.json({ data, status: "success", hasApiKey: hasApiKey() });
}
