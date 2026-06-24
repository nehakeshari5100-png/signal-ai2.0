import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";
import type { TVInterval, TVWidgetInstance } from "@/lib/tradingview/types";
import { TIMEFRAMES, getTvSymbol } from "@/lib/tradingview/symbols";

const TV_SCRIPT = "https://s3.tradingview.com/tv.js";

interface TradingViewChartProps {
  coinId?: string;
  interval?: TVInterval;
}

let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    if (window.TradingView) { resolve(); return; }
    const script = document.createElement("script");
    script.src = TV_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load TradingView script"));
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export function TradingViewChart({ coinId = "bitcoin", interval = "60" }: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<TVWidgetInstance | null>(null);
  const containerId = "tv-chart-" + useRef(Math.random().toString(36).slice(2, 8)).current;
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;

    // ── Destroy previous widget before creating new one ──
    if (widgetRef.current) {
      try { widgetRef.current.remove(); } catch { /* ignore */ }
      widgetRef.current = null;
    }
    setReady(false);
    setError(null);

    (async () => {
      try {
        await loadScript();
        if (cancelled || !containerRef.current) return;
        const TV = window.TradingView;
        if (!TV) { setError("TradingView not available"); return; }

        containerRef.current.id = containerId;
        const symbol = getTvSymbol(coinId);
        console.log(`[TV] Creating widget: symbol=${symbol} interval=${interval}`);
        widgetRef.current = new TV.widget({
          container_id: containerId,
          symbol,
          interval,
          theme: "dark",
          autosize: true,
          locale: "en",
          toolbar_bg: "#1e1e1e",
          enable_publishing: false,
          hide_top_toolbar: false,
          hide_legend: false,
          allow_symbol_change: true,
          save_image: false,
          studies: ["Volume@tv-basicstudies"],
          disabled_features: [
            "use_localstorage_for_settings",
            "header_saveload", "header_compare", "header_screenshot",
          ],
          enabled_features: ["hide_left_toolbar_by_default"],
        });

        const check = setInterval(() => {
          if (cancelled) return;
          try {
            if (widgetRef.current?.chart()) {
              console.log(`[TV] Widget ready: symbol=${symbol} interval=${interval}`);
              setReady(true);
              clearInterval(check);
            }
          } catch { /* not ready */ }
        }, 200);
        setTimeout(() => { clearInterval(check); setReady(true); }, 10000);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to initialize chart");
      }
    })();

    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coinId, interval]);

  return (
    <div className="relative h-full w-full min-h-[400px] lg:min-h-[500px]">
      {!ready && !error && (
        <div className="absolute inset-0 z-10">
          <Skeleton className="h-full w-full rounded-lg" />
        </div>
      )}
      {error && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg border border-destructive/50 bg-destructive/10">
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <span className="text-sm">{error}</span>
          </div>
        </div>
      )}
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}

export function TimeframeSelector({
  value, onChange,
}: { value: TVInterval; onChange: (v: TVInterval) => void }) {
  return (
    <div className="flex items-center gap-1 rounded-lg border bg-muted/30 p-0.5">
      {TIMEFRAMES.map((tf) => (
        <button
          key={tf.value}
          onClick={() => onChange(tf.value)}
          className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
            value === tf.value
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
          }`}
        >
          {tf.label}
        </button>
      ))}
    </div>
  );
}
