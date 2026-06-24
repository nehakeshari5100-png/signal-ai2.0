"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Key, ExternalLink, AlertCircle, CheckCircle2 } from "lucide-react";

interface ApiKeyWizardProps {
  onComplete: () => void;
}

export function ApiKeyWizard({ onComplete }: ApiKeyWizardProps) {
  const [apiKey, setApiKey] = useState("");
  const [step, setStep] = useState<"intro" | "enter" | "testing" | "done" | "error">("intro");
  const [testMessage, setTestMessage] = useState("");
  const mounted = useRef(true);

  useEffect(() => {
    return () => { mounted.current = false; };
  }, []);

  async function handleTest() {
    setStep("testing");
    try {
      const res = await fetch(`/api/coingecko?path=/ping&key=${encodeURIComponent(apiKey)}`);
      if (res.ok) {
        localStorage.setItem("CG_API_KEY", apiKey);
        setStep("done");
        setTestMessage("API key is valid!");
        setTimeout(() => {
          if (mounted.current) onComplete();
        }, 1500);
      } else {
        const body = await res.json();
        if (mounted.current) {
          setStep("error");
          setTestMessage(body.error || "Invalid API key");
        }
      }
    } catch {
      if (mounted.current) {
        setStep("error");
        setTestMessage("Network error testing key");
      }
    }
  }

  function handleSkip() {
    localStorage.removeItem("CG_API_KEY");
    onComplete();
  }

  if (step === "done") {
    return (
      <Card className="border-success/50">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-success" />
            <CardTitle className="text-lg">API Key Configured</CardTitle>
          </div>
          <CardDescription>CoinGecko API is ready to use.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Key className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">CoinGecko API Setup</CardTitle>
        </div>
        <CardDescription>
          {step === "intro" &&
            "Connect your CoinGecko API key for higher rate limits and pro data. Without a key, public endpoints are used (10-30 calls/min)."}
          {step === "enter" && "Paste your CoinGecko API key below. It stays in your browser session."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {step === "intro" && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-lg border p-3 text-sm">
              <AlertCircle className="h-4 w-4 text-warning shrink-0" />
              <span className="text-muted-foreground">
                No API key detected. Using public endpoints — rate limited to ~30 req/min.
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Get a free API key from{" "}
              <a
                href="https://www.coingecko.com/en/api"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                CoinGecko API Dashboard <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          </div>
        )}
        {step === "enter" && (
          <Input
            placeholder="CG-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
        )}
        {step === "testing" && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            Testing API key...
          </div>
        )}
        {step === "error" && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {testMessage}
          </div>
        )}
      </CardContent>
      <CardFooter className="gap-2">
        {step === "intro" && (
          <>
            <Button onClick={() => setStep("enter")}>Enter API Key</Button>
            <Button variant="ghost" onClick={handleSkip}>
              Continue without key
            </Button>
          </>
        )}
        {step === "enter" && (
          <>
            <Button onClick={handleTest} disabled={!apiKey.trim()}>
              Test & Save
            </Button>
            <Button variant="ghost" onClick={handleSkip}>
              Skip
            </Button>
          </>
        )}
        {step === "error" && (
          <Button variant="outline" onClick={() => setStep("enter")}>
            Try Again
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
