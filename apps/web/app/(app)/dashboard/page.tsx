import Link from "next/link";
import { Topbar } from "@/components/app-shell/topbar";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Building2, CalendarCheck, Timer, ArrowUpRight } from "lucide-react";
import { PipelineChart } from "./pipeline-chart";
import { NewCampaignDialog } from "./new-campaign-dialog";
import { DemoContextBanner } from "@/components/dashboard/demo-context-banner";

const priorityAccounts = [
  { name: "Northwind Data", stage: "Evaluating", score: 94, signal: "Intent surge · 6sense", contacts: 4 },
  { name: "Halo Robotics", stage: "Decision", score: 91, signal: "Champion job change", contacts: 3 },
  { name: "Vector Health", stage: "Aware", score: 87, signal: "Funding announced", contacts: 5 },
  { name: "Ionic Freight", stage: "Evaluating", score: 83, signal: "Pricing page ×3", contacts: 2 },
  { name: "Lumen Analytics", stage: "Decision", score: 79, signal: "Competitor churn", contacts: 6 },
];

const agentFeed = [
  { agent: "Research Agent", action: "Compiled dossier for Northwind Data", time: "2m ago", tone: "violet" },
  { agent: "Content Agent", action: "Drafted 3 emails for Halo Robotics — awaiting approval", time: "8m ago", tone: "amber" },
  { agent: "Outreach Agent", action: "Sequenced LinkedIn touch for Vector Health", time: "21m ago", tone: "cyan" },
  { agent: "Scoring Agent", action: "Re-scored 128 accounts after signal refresh", time: "44m ago", tone: "violet" },
  { agent: "Compliance Agent", action: "Flagged 1 asset for regional review", time: "1h ago", tone: "rose" },
];

const toneDot: Record<string, string> = {
  violet: "bg-violet",
  cyan: "bg-cyan",
  amber: "bg-amber",
  rose: "bg-rose",
};

export default function DashboardPage() {
  return (
    <>
      <Topbar
        title="Dashboard"
        description="Your revenue pulse across every autonomous workflow"
        actions={<NewCampaignDialog />}
      />

      <div className="flex-1 space-y-6 p-6 lg:p-8">
        <DemoContextBanner />

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground/70">
          <Badge variant="secondary" className="font-normal text-muted-foreground">Demo data</Badge>
          Simulated portfolio metrics — not connected to real enterprise data
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Pipeline influenced" value="$2.9M" delta="+34% this quarter" icon={DollarSign} />
          <StatCard label="Active target accounts" value="312" delta="+18 this week" icon={Building2} />
          <StatCard label="Agent-booked meetings" value="47" delta="+12 this week" icon={CalendarCheck} />
          <StatCard label="Avg. time-to-first-touch" value="6.4 hrs" delta="-41% vs. manual" icon={Timer} />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="glass rounded-2xl p-6 xl:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold tracking-tight">Pipeline generated</h2>
                <p className="text-sm text-muted-foreground">Total vs. agent-influenced, trailing 7 months</p>
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-violet" /> Total pipeline</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-cyan" /> Agent-influenced</span>
              </div>
            </div>
            <div className="mt-4">
              <PipelineChart />
            </div>
          </div>

          <div className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold tracking-tight">Live agent activity</h2>
              <span className="flex h-2 w-2 rounded-full bg-[#66e6a0] shadow-[0_0_10px_2px_rgba(102,230,160,0.6)]" />
            </div>
            <ul className="mt-4 space-y-4">
              {agentFeed.map((item, i) => (
                <li key={i} className="flex gap-3">
                  <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${toneDot[item.tone]}`} />
                  <div className="min-w-0">
                    <p className="text-sm leading-snug">
                      <span className="font-medium text-foreground">{item.agent}</span>{" "}
                      <span className="text-muted-foreground">{item.action}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{item.time}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Button variant="ghost" size="sm" className="mt-2 w-full justify-center text-muted-foreground">
              View full timeline <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold tracking-tight">Account priority queue</h2>
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              View all accounts <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="mt-4 divide-y divide-white/[0.06]">
            {priorityAccounts.map((acct) => {
              const isTracked = acct.name === "Northwind Data";
              const row = (
                <div
                  className={`flex items-center justify-between gap-4 py-3.5 ${isTracked ? "rounded-lg px-2 transition-colors hover:bg-white/[0.03]" : ""}`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-xs font-semibold">
                      {acct.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {acct.name}
                        {isTracked && <span className="ml-2 text-xs font-normal text-cyan">View intelligence →</span>}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{acct.signal}</p>
                    </div>
                  </div>
                  <div className="hidden shrink-0 items-center gap-6 sm:flex">
                    <Badge variant="secondary" className="font-normal">{acct.stage}</Badge>
                    <span className="text-xs text-muted-foreground">{acct.contacts} contacts</span>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet to-cyan"
                          style={{ width: `${acct.score}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-xs font-medium tabular-nums">{acct.score}</span>
                    </div>
                  </div>
                </div>
              );
              return isTracked ? (
                <Link key={acct.name} href="/intelligence">
                  {row}
                </Link>
              ) : (
                <div key={acct.name}>{row}</div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
