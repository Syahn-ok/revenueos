"use client";

import { motion } from "framer-motion";
import { Topbar } from "@/components/app-shell/topbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Building2,
  Users,
  Radio,
  Layers,
  Sparkles,
  Globe,
  MapPin,
  BrainCircuit,
} from "lucide-react";
import { DigitalTwin } from "./digital-twin";
import { useActiveCompany } from "@/components/providers/active-company-context";

const committee = [
  { name: "Priya Nair", title: "VP Engineering", persona: "Champion", weight: 0.9 },
  { name: "Sam Ortiz", title: "CTO", persona: "Economic Buyer", weight: 1 },
  { name: "Dana Wu", title: "Staff Engineer", persona: "Influencer", weight: 0.55 },
  { name: "Marcus Lee", title: "Procurement Lead", persona: "Blocker", weight: 0.4 },
];

const signals = [
  { label: "Intent surge on \"revenue orchestration\"", source: "6sense", strength: 92, time: "2 days ago" },
  { label: "Priya Nair joined from a customer account", source: "LinkedIn", strength: 88, time: "9 days ago" },
  { label: "14 new engineering roles posted", source: "Job boards", strength: 74, time: "3 weeks ago" },
  { label: "Visited pricing page 3 times", source: "Website", strength: 66, time: "4 weeks ago" },
];

const techStack = [
  "Salesforce", "HubSpot", "Segment", "Snowflake", "Looker", "Okta", "Slack", "AWS", "Datadog",
];

const personaTone: Record<string, string> = {
  "Champion": "bg-[#66e6a0]/15 text-[#66e6a0] border-[#66e6a0]/30",
  "Economic Buyer": "bg-violet/15 text-violet border-violet/30",
  "Influencer": "bg-cyan/15 text-cyan border-cyan/30",
  "Blocker": "bg-rose/15 text-rose border-rose/30",
};

export default function IntelligencePage() {
  const { activeCompany } = useActiveCompany();
  const summary = activeCompany?.summary;
  const real = activeCompany?.real;
  const displayName = activeCompany?.name ?? "Northwind Data";

  return (
    <>
      <Topbar
        title={`Company Intelligence · ${displayName}`}
        description={
          activeCompany
            ? "Live research from the Boardroom — the Digital Twin below is still the Northwind Data example"
            : "Your #1 priority account from the Dashboard — a live digital twin, continuously updated by the agent company"
        }
      />

      <div className="flex-1 space-y-6 p-6 lg:p-8">
        <div className="glass relative overflow-hidden rounded-2xl p-6 sm:p-8">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full opacity-20 blur-3xl"
            style={{ background: "var(--violet)" }}
          />
          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.05] text-xl font-semibold">
                {real?.logoUrl ? (
                  <img src={real.logoUrl} alt="" className="h-9 w-9 object-contain" />
                ) : (
                  displayName.slice(0, 2).toUpperCase()
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold tracking-tight">{displayName}</h2>
                  {activeCompany ? (
                    <Badge className="gap-1 border-cyan/30 bg-cyan/15 text-[10px] font-normal text-cyan" variant="outline">
                      <BrainCircuit className="h-3 w-3" /> Live from Boardroom
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="font-normal">Evaluating</Badge>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> {summary?.domain ?? "northwinddata.io"}</span>
                  <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" /> {summary?.industry ?? "Data Infrastructure"}</span>
                  {!activeCompany && (
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Austin, TX</span>
                  )}
                  <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {summary?.employeeEstimate ?? "480 employees"}</span>
                  {real?.secRevenue && <span className="text-[#66e6a0]">{real.secRevenue}</span>}
                  {real?.marketCap && <span>Market cap: {real.marketCap}</span>}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">ICP Score</p>
                <p className="text-3xl font-semibold tabular-nums text-gradient-static">{summary?.icpScore ?? 94}</p>
              </div>
              <Button className="gap-1.5 bg-gradient-to-r from-violet to-cyan text-background hover:opacity-90">
                <Sparkles className="h-3.5 w-3.5" /> Force resync
              </Button>
            </div>
          </div>
        </div>

        <Tabs defaultValue="overview">
          <TabsList className="glass h-auto w-full justify-start gap-1 bg-transparent p-1 sm:w-fit">
            <TabsTrigger value="overview" className="gap-1.5"><Sparkles className="h-3.5 w-3.5" /> Digital Twin</TabsTrigger>
            <TabsTrigger value="committee" className="gap-1.5"><Users className="h-3.5 w-3.5" /> Buying Committee</TabsTrigger>
            <TabsTrigger value="signals" className="gap-1.5"><Radio className="h-3.5 w-3.5" /> Signals</TabsTrigger>
            <TabsTrigger value="stack" className="gap-1.5"><Layers className="h-3.5 w-3.5" /> Tech Stack</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            {activeCompany && (
              <p className="mb-3 text-xs text-muted-foreground">
                AI-synthesized twin for {activeCompany.name}, grounded in the real data from the
                Boardroom — leadership, news, and tech stack are the real, verified parts; the rest is
                plausible analysis, not independently confirmed.
              </p>
            )}
            <DigitalTwin twin={activeCompany?.digitalTwin} />
          </TabsContent>

          <TabsContent value="committee" className="mt-6">
            {activeCompany && (
              <p className="mb-3 text-xs text-muted-foreground">
                Showing the Northwind Data example committee — {activeCompany.name}&rsquo;s real buying committee hasn&rsquo;t been researched yet.
              </p>
            )}
            <div className="glass divide-y divide-white/[0.06] rounded-2xl p-2">
              {committee.map((c, i) => (
                <motion.div
                  key={c.name}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.35 }}
                  className="flex items-center justify-between gap-4 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.05] text-xs font-semibold">
                      {c.name.split(" ").map((p) => p[0]).join("")}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.title}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant="outline" className={`border font-normal ${personaTone[c.persona]}`}>
                      {c.persona}
                    </Badge>
                    <div className="hidden items-center gap-2 sm:flex">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${c.weight * 100}%` }}
                          transition={{ delay: i * 0.1 + 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full rounded-full bg-gradient-to-r from-violet to-cyan"
                        />
                      </div>
                      <span className="w-8 text-right text-xs text-muted-foreground">{Math.round(c.weight * 100)}%</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="signals" className="mt-6">
            {activeCompany && (
              <p className="mb-3 text-xs text-muted-foreground">
                Showing the Northwind Data example signals — live intent signals for {activeCompany.name} aren&rsquo;t wired up yet.
              </p>
            )}
            <div className="glass space-y-5 rounded-2xl p-6">
              {signals.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.35 }}
                  className="flex items-start gap-4"
                >
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber/15">
                    <Radio className="h-3.5 w-3.5 text-amber" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-sm font-medium">{s.label}</p>
                      <span className="shrink-0 text-xs text-muted-foreground">{s.time}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">{s.source}</span>
                      <div className="h-1 w-28 overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${s.strength}%` }}
                          transition={{ delay: i * 0.1 + 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full rounded-full bg-amber"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="stack" className="mt-6">
            <div className="glass flex flex-wrap gap-2 rounded-2xl p-6">
              {(summary?.techStack ?? techStack).map((t) => (
                <Badge key={t} variant="secondary" className="px-3 py-1.5 text-sm font-normal">
                  {t}
                </Badge>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
