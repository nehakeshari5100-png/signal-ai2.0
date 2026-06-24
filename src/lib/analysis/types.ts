import type { ConfluenceOutput } from "@/lib/confluence/types";
import type { SignalOutput } from "@/lib/signal/types";
import type { TVInterval } from "@/lib/tradingview/types";

export interface AnalysisSnapshot {
  coinId: string;
  symbol: string;
  name: string;
  interval: TVInterval;
  days: string;
  price: number;
  confluence: ConfluenceOutput;
  signal: SignalOutput;
  analyzedAt: number;
}
