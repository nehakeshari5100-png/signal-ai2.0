import type { TVInterval } from "@/lib/tradingview/types";

export function intervalToDays(interval: TVInterval): string {
  switch (interval) {
    case "1":
    case "5":
    case "15":
      return "1";
    case "60":
      return "7";
    case "240":
      return "30";
    case "1D":
      return "90";
    default:
      return "90";
  }
}

export function intervalLabel(interval: TVInterval): string {
  switch (interval) {
    case "1": return "1m";
    case "5": return "5m";
    case "15": return "15m";
    case "60": return "1H";
    case "240": return "4H";
    case "1D": return "1D";
    default: return interval;
  }
}

export function isScalpInterval(interval: TVInterval): boolean {
  return interval === "1" || interval === "5" || interval === "15";
}
