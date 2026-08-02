import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06] px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-violet to-cyan text-background">
            <Sparkles className="h-3 w-3" strokeWidth={2.5} />
          </div>
          <span className="text-sm font-medium">RevenueOS</span>
        </Link>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} RevenueOS. Autonomous revenue intelligence.
        </p>
      </div>
    </footer>
  );
}
