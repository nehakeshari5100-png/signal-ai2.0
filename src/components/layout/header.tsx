"use client";

import { Bell, Search, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/60 backdrop-blur-xl px-6">
      <div className="relative flex flex-1 items-center">
        <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search markets, symbols, or assets..."
          className="h-9 w-64 rounded-lg border bg-card pl-9 text-sm focus-visible:ring-1 focus-visible:ring-primary/30"
        />
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="relative h-9 w-9 rounded-lg">
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-cyan shadow-[0_0_6px_hsl(187_85%_53%/0.6)]" />
        </Button>
        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg">
          <Settings className="h-4 w-4" />
        </Button>
        <Avatar className="h-8 w-8 ring-1 ring-primary/20">
          <AvatarFallback className="bg-gradient-to-br from-cyan/20 to-blue/20 text-xs font-semibold text-cyan">
            TG
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
