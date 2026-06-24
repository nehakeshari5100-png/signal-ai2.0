export type TVInterval = "1" | "5" | "15" | "60" | "240" | "1D";

export interface TVWidgetInstance {
  remove(): void;
  setSymbol(symbol: string, callback?: () => void): void;
  setResolution(resolution: string): void;
  chart(): {
    setSymbol(symbol: string, callback?: () => void): void;
    setResolution(resolution: string, callback?: () => void): void;
  };
}

export interface TVWindow {
  widget: new (config: Record<string, unknown>) => TVWidgetInstance;
}

declare global {
  interface Window {
    TradingView?: TVWindow;
  }
}
