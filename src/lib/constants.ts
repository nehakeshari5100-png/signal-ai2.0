export const APP_NAME = "TradeGPT";
export const APP_TAGLINE = "AI-Powered Market Intelligence";
export const APP_DESCRIPTION =
  "AI-powered market intelligence platform for traders and investors.";

export const ROUTES = {
  DASHBOARD: "/",
  ANALYSIS: "/analysis",
  SCANNER: "/scanner",
  HISTORY: "/history",
  SETTINGS: "/settings",
} as const;

export const API_ROUTES = {
  ANALYSIS: "/api/analysis",
  SCANNER: "/api/scanner",
  WATCHLIST: "/api/watchlist",
  HISTORY: "/api/history",
  AUTH: "/api/auth",
} as const;

export const NAV_ITEMS = [
  { label: "Dashboard", href: ROUTES.DASHBOARD, icon: "LayoutDashboard" },
  { label: "Analysis", href: ROUTES.ANALYSIS, icon: "LineChart" },
  { label: "Scanner", href: ROUTES.SCANNER, icon: "ScanSearch" },
  { label: "History", href: ROUTES.HISTORY, icon: "Clock" },
  { label: "Settings", href: ROUTES.SETTINGS, icon: "Settings" },
] as const;

export const ANALYSIS_TYPES = [
  "technical",
  "fundamental",
  "sentiment",
  "comprehensive",
] as const;

export const SCAN_INTERVALS = [
  "1m",
  "5m",
  "15m",
  "30m",
  "1h",
  "4h",
  "1d",
  "1w",
] as const;

export const MARKET_STATUS = {
  PRE: "pre-market",
  OPEN: "market-open",
  AFTER: "after-hours",
  CLOSED: "market-closed",
} as const;
