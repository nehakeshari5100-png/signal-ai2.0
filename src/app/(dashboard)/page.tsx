"use client";

import { motion } from "framer-motion";
import { MarketOverview, TrendingWidget } from "@/components/features/market-widget";
import { ApiKeyWizardClient } from "@/components/features/api-key-wizard-client";
import { StatsCard } from "@/components/features/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3, TrendingUp, Zap, Target, Wallet, Activity } from "lucide-react";

const stats = [
  { label: "Portfolio Value", value: "$128,450", change: "+12.5%", trend: "up" as const, icon: <Wallet className="h-4 w-4 text-cyan" />, gradient: "bg-gradient-to-br from-cyan/20 to-blue/20", glow: "hover:shadow-[0_0_30px_hsl(187_85%_53%/0.08)]" },
  { label: "Signal Accuracy", value: "87.3%", change: "+3.2%", trend: "up" as const, icon: <Target className="h-4 w-4 text-success" />, gradient: "bg-gradient-to-br from-success/20 to-emerald/20", glow: "hover:shadow-[0_0_30px_hsl(142_76%_36%/0.08)]" },
  { label: "Trades Generated", value: "1,247", change: "+184 today", trend: "up" as const, icon: <Zap className="h-4 w-4 text-purple" />, gradient: "bg-gradient-to-br from-purple/20 to-pink/20", glow: "hover:shadow-[0_0_30px_hsl(271_81%_56%/0.08)]" },
  { label: "Win Rate", value: "72.8%", change: "-1.2%", trend: "down" as const, icon: <BarChart3 className="h-4 w-4 text-warning" />, gradient: "bg-gradient-to-br from-warning/20 to-orange/20", glow: "hover:shadow-[0_0_30px_hsl(38_92%_50%/0.08)]" },
];

const recentSignals = [
  { symbol: "BTC", signal: "buy" as const, confidence: 87, reason: "Bullish engulfing on daily, strong volume" },
  { symbol: "ETH", signal: "sell" as const, confidence: 72, reason: "RSI divergence detected, overbought" },
  { symbol: "SOL", signal: "hold" as const, confidence: 65, reason: "Consolidation phase, no clear edge" },
  { symbol: "DOGE", signal: "buy" as const, confidence: 91, reason: "Breakout above resistance with volume" },
  { symbol: "ADA", signal: "buy" as const, confidence: 78, reason: "Volume surge at support level" },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-cyan to-blue bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time market intelligence at a glance.
          </p>
        </div>
        <ApiKeyWizardClient />
      </motion.div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {stats.map((stat) => (
          <StatsCard key={stat.label} {...stat} />
        ))}
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2"
        >
          <div className="glass-card rounded-xl p-5">
            <MarketOverview />
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="glass-card rounded-xl p-5">
            <TrendingWidget />
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-5 w-5 text-cyan" />
              AI Signals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentSignals.map((signal, i) => (
                <motion.div
                  key={signal.symbol}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.05 }}
                  className="group flex items-center justify-between rounded-lg border border-border/50 bg-card/30 p-3 transition-all duration-200 hover:border-primary/20 hover:bg-card/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-16 font-mono text-sm font-bold text-foreground">
                      {signal.symbol}
                    </span>
                    <div>
                      <p className="text-sm text-foreground/80">{signal.reason}</p>
                      <p className="text-xs text-muted-foreground">
                        Confidence: {signal.confidence}%
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      signal.signal === "buy"
                        ? "success"
                        : signal.signal === "sell"
                          ? "destructive"
                          : "secondary"
                    }
                    className="text-xs font-semibold"
                  >
                    {signal.signal.toUpperCase()}
                  </Badge>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
