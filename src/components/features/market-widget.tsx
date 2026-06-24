"use client";

import { useTopCoins, useTrending } from "@/hooks/use-market-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, TrendingUp, BarChart3 } from "lucide-react";

function formatPrice(n: number): string {
  return n >= 1 ? n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }) : `$${n.toFixed(6)}`;
}

function formatCompact(n: number): string {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(1)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  return formatPrice(n);
}

export function MarketOverview() {
  const { data: topCoins, error, refresh } = useTopCoins(10);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          <CardTitle className="text-lg">Market Overview</CardTitle>
        </div>
        {error && (
          <Badge variant="destructive" className="gap-1 text-xs">
            <AlertCircle className="h-3 w-3" />
            {error.code}
          </Badge>
        )}
      </CardHeader>
      <CardContent>
        {!topCoins ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <div className="space-y-1">
            {topCoins.slice(0, 10).map((coin) => (
              <div
                key={coin.id}
                className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 text-right text-xs text-muted-foreground shrink-0">{coin.market_cap_rank || "-"}</span>
                  <img src={coin.image} alt="" className="h-5 w-5 rounded-full shrink-0" />
                  <span className="text-sm font-medium truncate">{coin.symbol.toUpperCase()}</span>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="w-24 text-right font-mono text-sm">{formatPrice(coin.current_price)}</span>
                  <span className={`w-16 text-right font-mono text-sm ${coin.price_change_percentage_24h >= 0 ? "text-success" : "text-destructive"}`}>
                    {coin.price_change_percentage_24h >= 0 ? "+" : ""}{coin.price_change_percentage_24h?.toFixed(2)}%
                  </span>
                  <span className="w-20 text-right font-mono text-xs text-muted-foreground">{formatCompact(coin.market_cap)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function TrendingWidget() {
  const { data: trending, error } = useTrending();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          <CardTitle className="text-lg">Trending</CardTitle>
        </div>
        {error && (
          <Badge variant="destructive" className="gap-1 text-xs">
            <AlertCircle className="h-3 w-3" />
            {error.code}
          </Badge>
        )}
      </CardHeader>
      <CardContent>
        {!trending ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : (
          <div className="space-y-1">
            {trending.slice(0, 5).map((coin, i) => (
              <div key={coin.id} className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="w-5 text-xs text-muted-foreground">{i + 1}</span>
                  <img src={coin.thumb} alt="" className="h-5 w-5 rounded-full" />
                  <span className="text-sm font-medium">{coin.symbol.toUpperCase()}</span>
                </div>
                <span className="font-mono text-xs text-muted-foreground">{coin.price}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
