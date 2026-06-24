import { ArrowUp, ArrowDown, Minus } from "lucide-react";
import type { AnalysisSnapshot } from "@/lib/analysis/types";
import type { RiskMetrics } from "@/lib/analysis/risk-engine";

interface SignalPanelProps {
  snapshot: AnalysisSnapshot;
  risk: RiskMetrics;
}

const STYLES: Record<string, { border: string; bg: string; badge: string; text: string; icon: React.ReactNode }> = {
  BUY: {
    border: "border-emerald-500/30",
    bg: "bg-gradient-to-b from-emerald-500/15 to-emerald-500/5",
    badge: "bg-emerald-500/20 text-emerald-500",
    text: "text-emerald-500",
    icon: <ArrowUp className="h-5 w-5" />,
  },
  SELL: {
    border: "border-destructive/30",
    bg: "bg-gradient-to-b from-destructive/15 to-destructive/5",
    badge: "bg-destructive/20 text-destructive",
    text: "text-destructive",
    icon: <ArrowDown className="h-5 w-5" />,
  },
  WAIT: {
    border: "border-warning/30",
    bg: "bg-gradient-to-b from-warning/15 to-warning/5",
    badge: "bg-warning/20 text-warning",
    text: "text-warning",
    icon: <Minus className="h-5 w-5" />,
  },
};

function fmt(n: number): string {
  if (n === 0) return "--";
  return n >= 1000
    ? "$" + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "$" + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 });
}

function pct(n: number): string {
  return n.toFixed(1) + "%";
}

function rr(n: number): string {
  return "1:" + n.toFixed(2);
}

export function SignalPanel({ snapshot, risk }: SignalPanelProps) {
  const s = STYLES[risk.signal] || STYLES.WAIT;

  return (
    <div className={`rounded-xl border ${s.border} ${s.bg} overflow-hidden`}>
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 ${s.badge}`}>
            {s.icon}
            <span className="text-xl font-bold tracking-wide">{risk.signal}</span>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-bold ${s.text}`}>{risk.score}</div>
            <div className="text-xs text-muted-foreground">{risk.grade}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div>
            <div className="text-muted-foreground">Confidence</div>
            <div className="font-medium capitalize">{risk.confidence}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Risk</div>
            <div className="font-medium text-destructive">{pct(risk.riskPercent)}</div>
          </div>
          <div>
            <div className="text-muted-foreground">R:R</div>
            <div className="font-medium text-emerald-500">{rr(risk.rr1)}</div>
          </div>
        </div>

        <div className="rounded-lg bg-background/40 p-3 space-y-1">
          <LevelRow label="Entry" value={fmt(risk.entry)} color="text-foreground font-bold" />
          <LevelRow label="Stop Loss" value={fmt(risk.stopLoss)} color="text-destructive" />
          <LevelRow label="TP1" value={`${fmt(risk.takeProfit1)} (${rr(risk.rr1)})`} color="text-emerald-500" />
          <LevelRow label="TP2" value={`${fmt(risk.takeProfit2)} (${rr(risk.rr2)})`} color="text-emerald-400" />
          <LevelRow label="TP3" value={`${fmt(risk.takeProfit3)} (${rr(risk.rr3)})`} color="text-emerald-300" />
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed">
          {snapshot.symbol} · {snapshot.price > 0 ? fmt(snapshot.price) : "--"}
        </p>
      </div>
    </div>
  );
}

function LevelRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border/30 py-1.5 last:border-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={`font-mono text-sm font-semibold ${color}`}>{value}</span>
    </div>
  );
}
