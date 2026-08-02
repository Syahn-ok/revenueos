"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles, CornerDownLeft } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useCommandPalette } from "./command-palette-context";
import { useDemoMode } from "@/components/demo-mode/demo-mode-context";
import { NAV_ITEMS } from "@/components/app-shell/nav-items";

type Entry = { id: string; label: string; description: string; onSelect: () => void; icon: typeof Sparkles };

export function CommandPalette() {
  const { isOpen, close, toggle } = useCommandPalette();
  const { open: openDemo } = useDemoMode();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  // The global ⌘K / Ctrl+K listener — this is what makes the topbar's
  // keyboard hint a real shortcut instead of a decorative label.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggle();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [isOpen]);

  const entries: Entry[] = useMemo(
    () => [
      {
        id: "demo",
        label: "Start Autonomous Campaign",
        description: "Play the full Demo Mode sequence",
        icon: Sparkles,
        onSelect: () => {
          close();
          openDemo();
        },
      },
      ...NAV_ITEMS.map((item) => ({
        id: item.href,
        label: item.label,
        description: item.description,
        icon: item.icon,
        onSelect: () => {
          close();
          router.push(item.href);
        },
      })),
    ],
    [close, openDemo, router]
  );

  const filtered = entries.filter(
    (e) => e.label.toLowerCase().includes(query.toLowerCase()) || e.description.toLowerCase().includes(query.toLowerCase())
  );

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[activeIndex]?.onSelect();
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(o) => (o ? undefined : close())}>
      <DialogContent showCloseButton={false} className="glass-strong max-w-lg gap-0 overflow-hidden p-0 sm:max-w-lg">
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Jump to a page, or start the demo…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-muted-foreground">esc</kbd>
        </div>
        <div data-lenis-prevent className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">No matches.</p>
          )}
          {filtered.map((entry, i) => (
            <button
              key={entry.id}
              onClick={entry.onSelect}
              onMouseEnter={() => setActiveIndex(i)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                i === activeIndex ? "bg-white/[0.06]" : ""
              }`}
            >
              <entry.icon className="h-4 w-4 shrink-0 text-cyan" strokeWidth={1.75} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{entry.label}</span>
                <span className="block truncate text-xs text-muted-foreground">{entry.description}</span>
              </span>
              {i === activeIndex && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
