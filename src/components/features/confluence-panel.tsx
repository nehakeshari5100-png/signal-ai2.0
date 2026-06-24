"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus, BarChart3, Activity, Zap, Sparkles } from "lucide-react";
import type { ConfluenceOutput, ComponentScore } from "@/lib/confluence/types";

function GradeBadge({ grade }: { grade: string }) {
  const colorMap: Record<string, string> = {
    "A+": "bg-success text-success-foreground",
    "A": "bg-primary text-primary-foreground",
    "B": "bg-warning text-warning-foreground",
    "C": "bg-destructive text-destructive-foreground",
  };

  return (
    <span className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-lg font-bold ${colorMap[grade] || "bg-muted text-muted-foreground"}`}>
      {grade}
    </span>
  );
}

function ConfidenceDot({ level }: { level: string }) {
  const colors: Record<string, string> = {
    high: "bg-success",
    medium: "bg-warning",
    low: "bg-destructive",
  };

  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${colors[level] || "bg-muted"}`} />;
}

function ComponentRow({ label, comp }: { label: string; comp: ComponentScore }) {
  const pct = comp.max > 0 ? Math.round((comp.score / comp.max) * 100) : 0;
  const barColor = pct >= 70 ? "bg-success" : pct >= 40 ? "bg-warning" : "bg-destructive";

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium">{label}</span>
        <span className="text-xs text-muted-foreground">{comp.score}/{comp.max}</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-muted">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-[10px] text-muted-foreground leading-tight">{comp.reasoning}</p>
    </div>
  );
}

export function ConfluencePanel({ data, loading }: { data: ConfluenceOutput | null; loading: boolean }) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40" />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-1">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-1.5 w-full" />
              <Skeleton className="h-3 w-48" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg">Confluence Score</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-3xl font-bold text-muted-foreground">--</span>
            <span className="text-sm text-muted-foreground">/ 100</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {["Trend (25)", "Structure (25)", "EMA (15)", "RSI (10)", "Volume (15)", "Momentum (10)"].map((label) => (
              <div key={label} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">{label}</span>
                  <span className="text-xs text-muted-foreground">--/--</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted" />
                <p className="text-[10px] text-muted-foreground">Waiting for data...</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const { confluenceScore, confidence, grade, components } = data;

  const scoreColor = confluenceScore >= 75 ? "text-success" : confluenceScore >= 50 ? "text-warning" : "text-destructive";

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Confluence Score</CardTitle>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <ConfidenceDot level={confidence} />
            <span className="text-xs capitalize text-muted-foreground">{confidence} confidence</span>
          </div>
          <GradeBadge grade={grade} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <span className={`text-3xl font-bold ${scoreColor}`}>{confluenceScore}</span>
          <span className="text-sm text-muted-foreground">/ 100</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <ComponentRow label="Trend (25)" comp={components.trend} />
          <ComponentRow label="Structure (25)" comp={components.marketStructure} />
          <ComponentRow label="EMA (15)" comp={components.ema} />
          <ComponentRow label="RSI (10)" comp={components.rsi} />
          <ComponentRow label="Volume (15)" comp={components.volume} />
          <ComponentRow label="Momentum (10)" comp={components.momentum} />
        </div>
      </CardContent>
    </Card>
  );
}
