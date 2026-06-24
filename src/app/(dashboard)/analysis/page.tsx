"use client";
import { useState, useCallback, useRef, useEffect } from "react";
import { TradingViewChart, TimeframeSelector } from "@/components/features/tradingview-chart";
import { SignalPanel } from "@/components/features/signal-panel";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Play } from "lucide-react";
import { searchTvSymbols, getTvSymbol } from "@/lib/tradingview/symbols";
import { useAnalysis } from "@/hooks/use-analysis";
import { computeRisk } from "@/lib/analysis/risk-engine";
import type { TVInterval } from "@/lib/tradingview/types";

export default function AnalysisPage() {
  const [coinId, setCoinId] = useState("bitcoin");
  const [interval, setInterval] = useState<TVInterval>("60");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const { snapshot, loading, analyze } = useAnalysis();

  const validated = snapshot !== null && snapshot.coinId === coinId && snapshot.interval === interval;

  // ── Debug log every render ──
  console.log(`[DEBUG] Selected: coin=${coinId} interval=${interval}`);
  console.log(`[DEBUG] Chart:    symbol=${getTvSymbol(coinId)} interval=${interval}`);
  if (snapshot) {
    console.log(`[DEBUG] Snapshot: coin=${snapshot.coinId} interval=${snapshot.interval} symbol=${snapshot.symbol} price=$${snapshot.price}`);
    console.log(`[DEBUG] Signal:   ${snapshot.signal.signal} grade=${snapshot.signal.grade} score=${snapshot.signal.confluenceScore}`);
    console.log(`[DEBUG] Levels:   entry=$${snapshot.confluence.levels.entry} SL=$${snapshot.confluence.levels.stopLoss} TP1=$${snapshot.confluence.levels.takeProfit1}`);
    console.log(`[DEBUG] Validated: ${validated} (coinMatch=${snapshot.coinId === coinId} tfMatch=${snapshot.interval === interval})`);
  }

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const results = search.length >= 2 ? searchTvSymbols(search) : [];

  const handleSearchSelect = useCallback((id: string) => {
    setCoinId(id);
    setSearch("");
    setSearchOpen(false);
    analyze(id, interval);
  }, [analyze, interval]);

  const handleIntervalChange = useCallback((v: TVInterval) => {
    setInterval(v);
    if (snapshot) analyze(coinId, v);
  }, [analyze, coinId, snapshot]);

  const handleAnalyze = useCallback(() => {
    analyze(coinId, interval);
  }, [analyze, coinId, interval]);

  let content: React.ReactNode;

  if (!snapshot && !loading) {
    content = (
      <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
        Click Analyze to start
      </div>
    );
  } else if (loading) {
    content = (
      <div className="flex flex-1 items-center justify-center">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  } else if (!validated) {
    content = (
      <div className="flex flex-1 items-center justify-center text-sm text-destructive">
        Analysis synchronization failed.
      </div>
    );
  } else {
    content = (
      <>
        <div className="order-2 lg:order-1 flex-1 min-h-[400px] lg:min-h-0 rounded-xl border bg-card/30 overflow-hidden">
          <TradingViewChart coinId={coinId} interval={interval} />
        </div>
        <div className="order-1 lg:order-2 w-full lg:w-80 xl:w-96 shrink-0">
          <SignalPanel snapshot={snapshot!} risk={computeRisk(snapshot!)} />
        </div>
      </>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center gap-3 flex-wrap">
        <div ref={searchRef} className="relative">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search coin..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setSearchOpen(true); }}
              onFocus={() => setSearchOpen(true)}
              className="w-44 sm:w-56 pl-8 bg-card/50 border-border/50"
            />
          </div>
          {searchOpen && results.length > 0 && (
            <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-lg border bg-background p-2 shadow-lg">
              {results.map((coin) => (
                <button
                  key={coin.coinId}
                  className="flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-sm hover:bg-accent"
                  onClick={() => handleSearchSelect(coin.coinId)}
                >
                  <span className="font-medium">{coin.symbol}</span>
                  <span className="text-muted-foreground">{coin.name}</span>
                </button>
              ))}
            </div>
          )}
          {searchOpen && search.length >= 2 && results.length === 0 && (() => {
            const tvSymbol = getTvSymbol(search);
            if (!tvSymbol.includes(":")) return null;
            return (
              <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-lg border bg-background p-2 shadow-lg">
                <button
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent"
                  onClick={() => handleSearchSelect(search)}
                >
                  <span className="font-medium">{tvSymbol}</span>
                </button>
              </div>
            );
          })()}
        </div>

        <TimeframeSelector value={interval} onChange={handleIntervalChange} />

        <Button onClick={handleAnalyze} disabled={loading} size="sm" className="gap-1.5 font-semibold">
          {loading ? (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            <Play className="h-3.5 w-3.5 fill-current" />
          )}
          {loading ? "Analyzing..." : "Analyze"}
        </Button>
      </div>

      <div className="flex flex-1 flex-col lg:flex-row gap-3 min-h-0">
        {content}
      </div>
    </div>
  );
}
