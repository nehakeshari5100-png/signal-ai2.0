"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/lib/constants";
import {
  LayoutDashboard, LineChart, ScanSearch, Clock, Settings,
} from "lucide-react";
import { motion } from "framer-motion";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard, LineChart, ScanSearch, Clock, Settings,
};

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan to-blue">
          <span className="text-sm font-bold text-black">T</span>
          <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-cyan/20 to-blue/20 blur-sm" />
        </div>
        <div className="flex flex-col">
          <span className="bg-gradient-to-r from-cyan to-blue bg-clip-text text-sm font-bold text-transparent">
            TradeGPT
          </span>
          <span className="text-[10px] leading-tight text-sidebar-muted">
            AI-Powered Intelligence
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3 pt-4">
        {NAV_ITEMS.slice(0, 4).map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = pathname === item.href;

          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={cn(
                  "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "text-cyan"
                    : "text-sidebar-muted hover:text-sidebar-foreground",
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-lg bg-cyan/5"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                {isActive && (
                  <div className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-cyan shadow-[0_0_8px_hsl(187_85%_53%/0.5)]" />
                )}
                {Icon && <Icon className="relative h-4 w-4" />}
                <span className="relative">{item.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        {(() => {
          const item = NAV_ITEMS[4];
          const Icon = iconMap[item.icon];
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={cn(
                  "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "text-cyan"
                    : "text-sidebar-muted hover:text-sidebar-foreground",
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-cyan shadow-[0_0_8px_hsl(187_85%_53%/0.5)]" />
                )}
                {Icon && <Icon className="h-4 w-4" />}
                {item.label}
              </motion.div>
            </Link>
          );
        })()}
      </div>
    </aside>
  );
}
