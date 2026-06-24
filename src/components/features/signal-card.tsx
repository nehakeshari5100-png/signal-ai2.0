"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, Target, Ban, ArrowUpRight, ArrowDownRight, DollarSign, GanttChart } from "lucide-react";

interface SignalCardProps {
  signal: "BUY" | "SELL" | "WAIT";
  grade: string;
  confidence: number;
  price: number;
  entry: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  takeProfit3: number;
  riskReward: number;
  reasons: string[];
}

const signalConfig = {
  BUY: {
    icon: TrendingUp,
    gradient: "from-success/20 to-success/5",
    glow: "glow-success",
    border: "border-success/20",
    badge: "bg-success text-white",
    text: "text-success",
    bg: "bg-success/10",
  },
  SELL: {
    icon: TrendingDown,
    gradient: "from-destructive/20 to-destructive/5",
    glow: "glow-destructive",
    border: "border-destructive/20",
    badge: "bg-destructive text-white",
    text: "text-destructive",
    bg: "bg-destructive/10",
  },
  WAIT: {
    icon: Minus,
    gradient: "from-warning/20 to-warning/5",
    glow: "glow-warning",
    border: "border-warning/20",
    badge: "bg-warning text-white",
    text: "text-warning",
    bg: "bg-warning/10",
  },
};

export function SignalCard({ signal, grade, confidence, price, entry, stopLoss, takeProfit1, takeProfit2, takeProfit3, riskReward, reasons }: SignalCardProps) {
  const config = signalConfig[signal];
  const SignalIcon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative overflow-hidden rounded-xl border ${config.border} bg-card/30 backdrop-blur-xl p-6 ${config.glow}`}
    >
      <div className={`absolute inset-0 opacity-[0.04] bg-gradient-to-br ${config.gradient}`} />
      <div className="relative space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${config.bg}`}>
              <SignalIcon className={`h-6 w-6 ${config.text}`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-2xl font-bold ${config.text}`}>{signal}</span>
                <span className={`rounded-full ${config.badge} px-2 py-0.5 text-xs font-semibold`}>{grade}</span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-muted-foreground">Confidence</span>
                <div className="flex items-center gap-1">
                  <div className="h-1.5 w-16 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${confidence}%` }}
                      className={`h-full rounded-full ${signal === "BUY" ? "bg-success" : signal === "SELL" ? "bg-destructive" : "bg-warning"}`}
                    />
                  </div>
                  <span className={`text-xs font-semibold ${config.text}`}>{confidence}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="space-y-1">
            <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
              <DollarSign className="h-3 w-3" /> Entry
            </span>
            <span className="text-sm font-semibold font-mono">${entry.toLocaleString()}</span>
          </div>
          <div className="space-y-1">
            <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
              <Ban className="h-3 w-3" /> Stop Loss
            </span>
            <span className="text-sm font-semibold font-mono text-destructive">${stopLoss.toLocaleString()}</span>
          </div>
          <div className="space-y-1">
            <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
              <Target className="h-3 w-3" /> R:R
            </span>
            <span className="text-sm font-semibold font-mono text-success">1:{riskReward.toFixed(1)}</span>
          </div>
          <div className="space-y-1">
            <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
              <DollarSign className="h-3 w-3" /> Current
            </span>
            <span className="text-sm font-semibold font-mono">${price.toLocaleString()}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border border-success/10 bg-success/5 p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-success">TP1</span>
            <p className="mt-0.5 font-mono text-sm font-semibold">${takeProfit1.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border border-primary/10 bg-primary/5 p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-cyan">TP2</span>
            <p className="mt-0.5 font-mono text-sm font-semibold">${takeProfit2.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border border-purple/10 bg-purple/5 p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-purple">TP3</span>
            <p className="mt-0.5 font-mono text-sm font-semibold">${takeProfit3.toLocaleString()}</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Signal Rationale</span>
          <ul className="space-y-1">
            {reasons.slice(0, 3).map((reason, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted-foreground/40" />
                {reason}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
