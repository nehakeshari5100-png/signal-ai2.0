"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Activity, BarChart3, Zap, ArrowUp, ArrowDown } from "lucide-react";
import type { IndicatorOutput } from "@/lib/indicators/types";

function formatPrice(p: number): string {
  return p >= 1
    ? p.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : p.toFixed(6);
}

function EMABadge({ label, value, price }: { label: string; value: number | null; price: number }) {
  if (value === null) {
    return <span className="text-xs text-muted-foreground">{label}: --</span>;
  }
  const above = price > value;
  return (
    <span className={`text-xs font-mono ${above ? "text-success" : "text-destructive"}`}>
      {label}: <span className="font-medium">${formatPrice(value)}</span>
      {above ? " ↑" : " ↓"}
    </span>
  );
}

export function IndicatorPanel({ data, loading }: { data: IndicatorOutput | null; loading: boolean }) {
  if (loading) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-5 w-24" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {["Moving Averages", "RSI (14)", "Momentum", "ATR (14)"].map((label) => (
              <div key={label} className="space-y-1">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-lg font-bold text-muted-foreground">--</p>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-4">
            {["Volume Trend", "Trend Strength"].map((label) => (
              <div key={label} className="space-y-1">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium text-muted-foreground">--</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const { ema, rsi, atr, volume, momentum, trendStrength } = data;

  const rsiColor = rsi.value !== null
    ? rsi.value >= 70 ? "text-destructive" : rsi.value <= 30 ? "text-success" : "text-foreground"
    : "text-muted-foreground";

  const strengthColor = trendStrength.label === "strong"
    ? "text-success" : trendStrength.label === "weak"
    ? "text-destructive" : "text-warning";

  const momIcon = momentum.signal === "positive"
    ? <ArrowUp className="h-4 w-4 text-success" />
    : momentum.signal === "negative"
    ? <ArrowDown className="h-4 w-4 text-destructive" />
    : <Activity className="h-4 w-4 text-muted-foreground" />;

  const volIcon = volume.value === "increasing"
    ? <TrendingUp className="h-4 w-4 text-success" />
    : volume.value === "decreasing"
    ? <TrendingDown className="h-4 w-4 text-destructive" />
    : <Activity className="h-4 w-4 text-muted-foreground" />;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Moving Averages</p>
            <div className="flex flex-col gap-0.5">
              <EMABadge label="EMA20" value={ema.ema20} price={data.price} />
              <EMABadge label="EMA50" value={ema.ema50} price={data.price} />
              <EMABadge label="EMA200" value={ema.ema200} price={data.price} />
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">RSI (14)</p>
            <p className={`text-lg font-bold ${rsiColor}`}>
              {rsi.value !== null ? rsi.value.toFixed(1) : "--"}
            </p>
            {rsi.value !== null && (
              <Badge variant={rsi.signal === "overbought" ? "destructive" : rsi.signal === "oversold" ? "success" : "secondary"} className="text-[10px]">
                {rsi.signal}
              </Badge>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Momentum</p>
            <div className="flex items-center gap-1.5">
              {momIcon}
              <span className={`text-lg font-bold ${momentum.signal === "positive" ? "text-success" : momentum.signal === "negative" ? "text-destructive" : ""}`}>
                {momentum.value > 0 ? "+" : ""}{momentum.value.toFixed(1)}%
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground capitalize">{momentum.signal}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">ATR (14)</p>
            <div className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-muted-foreground" />
              <span className="text-lg font-bold">${atr.value.toFixed(2)}</span>
            </div>
            <p className="text-[10px] text-muted-foreground">{atr.percent.toFixed(2)}% of price</p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Volume Trend</p>
            <div className="flex items-center gap-1.5">
              {volIcon}
              <span className="text-sm font-medium capitalize">{volume.value}</span>
            </div>
            <p className="text-[10px] text-muted-foreground">{volume.ratio}x vs avg</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Trend Strength</p>
            <div className="flex items-center gap-1.5">
              <BarChart3 className={`h-4 w-4 ${strengthColor}`} />
              <span className={`text-lg font-bold ${strengthColor}`}>{trendStrength.value}</span>
            </div>
            <p className={`text-[10px] font-medium capitalize ${strengthColor}`}>{trendStrength.label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
