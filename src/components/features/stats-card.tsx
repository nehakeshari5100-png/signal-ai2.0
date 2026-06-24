"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatsCardProps {
  label: string;
  value: string;
  change?: string;
  trend?: "up" | "down" | "neutral";
  icon: React.ReactNode;
  gradient: string;
  glow: string;
}

export function StatsCard({ label, value, change, trend, icon, gradient, glow }: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-xl border bg-card/40 backdrop-blur-xl p-5 ${glow} transition-all duration-300 hover:border-primary/20`}
    >
      <div className={`absolute inset-0 opacity-[0.03] ${gradient}`} />
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground tracking-wide uppercase">{label}</span>
          <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${gradient}`}>
            {icon}
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight">{value}</span>
          {change && (
            <span className={`flex items-center gap-0.5 text-xs font-medium ${
              trend === "up" ? "text-success" : trend === "down" ? "text-destructive" : "text-muted-foreground"
            }`}>
              {trend === "up" ? <TrendingUp className="h-3 w-3" /> : trend === "down" ? <TrendingDown className="h-3 w-3" /> : null}
              {change}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
