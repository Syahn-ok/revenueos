"use client";

import { motion } from "framer-motion";
import { Topbar } from "@/components/app-shell/topbar";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { ChannelAttributionChart } from "./charts";
import { useActiveCompany } from "@/components/providers/active-company-context";
import { DollarSign, Percent, Users2, Gauge, Clock, Target, BrainCircuit, Send } from "lucide-react";

const funnel = [
  { stage: "Accounts identified", value: 1240, pct: 100 },
  { stage: "Engaged by an agent", value: 812, pct: 65 },
  { stage: "Replied / interacted", value: 289, pct: 23 },
  { stage: "Meeting booked", value: 118, pct: 9.5 },
  { stage: "Opportunity created", value: 74, pct: 6 },
];

function FunnelBar({ label, valueLabel, pct, delay }: { label: string; valueLabel: string; pct: number; delay: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span>{label}</span>
        <span className="tabular-nums text-muted-foreground">{valueLabel}</span>
      </div>
      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ delay, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full bg-gradient-to-r from-violet to-cyan"
        />
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const { activeCompany } = useActiveCompany();
  const projection = activeCompany?.accountProjection;

  return (
    <>
      <Topbar title="Analytics" description="Revenue impact and attribution across every agent-driven touch" />

      <div className="flex-1 space-y-6 p-6 lg:p-8">
        {projection ? (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground/70">
            <Badge className="gap-1 border-cyan/30 bg-cyan/15 font-normal text-cyan" variant="outline">
              <BrainCircuit className="h-3 w-3" /> AI projection
            </Badge>
            What pursuing {activeCompany!.name} might look like — projected, not real analytics
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground/70">
            <Badge variant="secondary" className="font-normal text-muted-foreground">Demo data</Badge>
            Simulated portfolio-wide metrics — not connected to real enterprise data
          </div>
        )}

        {projection ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Projected deal size" value={projection.projectedDealSize} icon={DollarSign} />
              <StatCard label="Projected sales cycle" value={`${projection.projectedCycleDays} days`} icon={Clock} />
              <StatCard label="Meeting probability" value={`${projection.meetingProbability}%`} icon={Target} />
              <StatCard label="Cost per meeting (est.)" value={projection.costPerMeetingEstimate} icon={Gauge} />
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
              <div className="glass rounded-2xl p-6 xl:col-span-2">
                <h2 className="flex items-center gap-2 font-semibold tracking-tight">
                  <Send className="h-4 w-4 text-cyan" /> Recommended channel
                </h2>
                <p className="mt-3 text-2xl font-semibold">{projection.recommendedChannel}</p>
                <p className="mt-2 text-sm text-muted-foreground">{projection.channelReasoning}</p>
              </div>

              <div className="glass rounded-2xl p-6 xl:col-span-3">
                <h2 className="font-semibold tracking-tight">Projected engagement funnel</h2>
                <p className="text-sm text-muted-foreground">For this account specifically</p>
                <div className="mt-6 space-y-4">
                  <FunnelBar label="Reply probability" valueLabel={`${projection.replyProbability}%`} pct={projection.replyProbability} delay={0} />
                  <FunnelBar label="Meeting probability" valueLabel={`${projection.meetingProbability}%`} pct={projection.meetingProbability} delay={0.12} />
                  <FunnelBar label="Close probability" valueLabel={`${projection.closeProbability}%`} pct={projection.closeProbability} delay={0.24} />
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Revenue influenced" value="$8.4M" delta="+27% QoQ" icon={DollarSign} />
              <StatCard label="Agent-to-human handoff rate" value="9.5%" delta="+1.8pt" icon={Percent} />
              <StatCard label="Accounts engaged" value="812" delta="+64 this month" icon={Users2} />
              <StatCard label="Cost per meeting" value="$212" delta="-38% vs. manual SDR" trend="up" icon={Gauge} />
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
              <div className="glass rounded-2xl p-6 xl:col-span-2">
                <h2 className="font-semibold tracking-tight">Pipeline by channel</h2>
                <p className="text-sm text-muted-foreground">Trailing quarter</p>
                <div className="mt-2">
                  <ChannelAttributionChart />
                </div>
              </div>

              <div className="glass rounded-2xl p-6 xl:col-span-3">
                <h2 className="font-semibold tracking-tight">Engagement funnel</h2>
                <p className="text-sm text-muted-foreground">From identification to opportunity</p>
                <div className="mt-6 space-y-4">
                  {funnel.map((f, i) => (
                    <FunnelBar key={f.stage} label={f.stage} valueLabel={f.value.toLocaleString()} pct={f.pct} delay={i * 0.12} />
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
