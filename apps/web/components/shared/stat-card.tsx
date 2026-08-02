import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  delta,
  trend = "up",
  icon: Icon,
  className,
}: {
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down";
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <div className={cn("glass group relative overflow-hidden rounded-2xl p-5", className)}>
      <div
        className="absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-40"
        style={{ background: "var(--violet)" }}
        aria-hidden
      />
      <div className="relative flex items-start justify-between">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        {Icon && <Icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} />}
      </div>
      <p className="relative mt-3 text-3xl font-semibold tabular-nums tracking-tight">
        {value}
      </p>
      {delta && (
        <p
          className={cn(
            "relative mt-2 flex items-center gap-1 text-xs font-medium",
            trend === "up" ? "text-[#66e6a0]" : "text-[#ff5d6c]"
          )}
        >
          {trend === "up" ? (
            <ArrowUpRight className="h-3 w-3" />
          ) : (
            <ArrowDownRight className="h-3 w-3" />
          )}
          {delta}
        </p>
      )}
    </div>
  );
}
