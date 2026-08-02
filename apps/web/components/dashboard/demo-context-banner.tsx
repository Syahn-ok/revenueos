"use client";

import { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemoMode } from "@/components/demo-mode/demo-mode-context";

const DISMISS_KEY = "revos_dismissed_context_banner";

/** First-run context for new users — explains the one running example
 *  (Northwind Data) that every other page in the app assumes you already
 *  understand. Dismiss choice persists locally so it only shows once. */
export function DemoContextBanner() {
  const [dismissed, setDismissed] = useState(true);
  const { open } = useDemoMode();

  useEffect(() => {
    setDismissed(localStorage.getItem(DISMISS_KEY) === "1");
  }, []);

  if (dismissed) return null;

  return (
    <div className="glass flex flex-col gap-3 rounded-2xl border border-violet/20 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">New here?</span> This is a demo built
          around one example: imagine you're a salesperson, and{" "}
          <span className="font-medium text-foreground">Northwind Data</span> is the customer
          you're trying to win. Intelligence, Knowledge Graph, and Simulation Lab all show AI
          agents researching and pursuing that same deal, from different angles.
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2 pl-7 sm:pl-0">
        <Button size="sm" variant="outline" onClick={open} className="gap-1.5">
          <Sparkles className="h-3.5 w-3.5" /> Watch guided demo
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            localStorage.setItem(DISMISS_KEY, "1");
            setDismissed(true);
          }}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
