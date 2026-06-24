"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ApiKeyWizard } from "@/components/features/api-key-wizard";
import { Key } from "lucide-react";

function hasClientKey(): boolean {
  return typeof process !== "undefined" && !!process.env.NEXT_PUBLIC_COINGECKO_API_KEY;
}

export function ApiKeyWizardClient() {
  const [open, setOpen] = useState(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  if (hasClientKey()) return null;

  if (!open) {
    return (
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Key className="mr-1.5 h-3.5 w-3.5" />
        Add API Key
      </Button>
    );
  }

  return <ApiKeyWizard onComplete={() => { if (mounted.current) setOpen(false); }} />;
}
