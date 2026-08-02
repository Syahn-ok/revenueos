export type { Metric, Scenario } from "@/lib/scenario-types";
import type { Scenario } from "@/lib/scenario-types";

export const SCENARIOS: Scenario[] = [
  {
    id: "microsoft-cheaper",
    prompt: "What if Microsoft launches a cheaper product?",
    parsed: { entity: "Microsoft (new competitor)", eventType: "Price-led market entry", magnitude: "~25% below our list price" },
    agents: ["Competitor Agent", "Financial Agent", "Strategy Agent", "Critic Agent"],
    metrics: [
      { label: "Highest competitor threat", before: "DataForge · 82%", after: "Microsoft · 91%", trend: "up", goodDirection: "down" },
      { label: "Win probability", before: "68%", after: "47%", trend: "down", goodDirection: "up" },
      { label: "Risk score", before: "38", after: "64", trend: "up", goodDirection: "down" },
      { label: "Recommended sales cycle", before: "45 days", after: "28 days", trend: "down", goodDirection: "flat" },
    ],
    narrativeBefore:
      "Lead with a platform-migration narrative; no urgency pressure, standard evaluation pace.",
    narrativeAfter:
      "Pivot to a switching-cost and reliability narrative — Microsoft's price is real but their orchestration depth isn't there yet. Compress the timeline: get to a technical proof-of-value before the account benchmarks pricing across all three vendors.",
  },
  {
    id: "aws-price-increase",
    prompt: "What if AWS increases prices?",
    parsed: { entity: "AWS (infrastructure vendor)", eventType: "Cost shock to account's stack", magnitude: "+20% compute pricing" },
    agents: ["Financial Agent", "Research Agent", "Strategy Agent"],
    metrics: [
      { label: "New pain point surfaced", before: "None", after: "\"Rising infra costs squeeze budget\"", trend: "up", goodDirection: "up" },
      { label: "Projected deal size", before: "$180K ARR", after: "$150K ARR", trend: "down", goodDirection: "up" },
      { label: "Budget confidence interval", before: "±12%", after: "±22%", trend: "up", goodDirection: "down" },
      { label: "Win probability", before: "68%", after: "71%", trend: "up", goodDirection: "up" },
    ],
    narrativeBefore:
      "Lead with platform-migration value; budget assumed stable, no urgency around cost.",
    narrativeAfter:
      "Add a cost-efficiency angle: position RevenueOS as budget relief elsewhere in the stack, since infra spend just got more expensive. Counterintuitively this increases win probability — but narrows the deal size we should anchor on.",
  },
  {
    id: "cto-change",
    prompt: "What if the CTO changes?",
    parsed: { entity: "Sam Ortiz (CTO, economic buyer)", eventType: "Leadership departure", magnitude: "Immediate — successor unknown" },
    agents: ["Relationship Agent", "Critic Agent", "Strategy Agent"],
    metrics: [
      { label: "Buying committee stability", before: "Stable", after: "Disrupted", trend: "down", goodDirection: "up" },
      { label: "Risk score", before: "38", after: "71", trend: "up", goodDirection: "down" },
      { label: "Primary champion reliance", before: "Split (Priya + Sam)", after: "Priya Nair only", trend: "flat", goodDirection: "flat" },
      { label: "Recommended sales cycle", before: "45 days", after: "70 days", trend: "up", goodDirection: "down" },
    ],
    narrativeBefore:
      "Engage both Priya Nair (champion) and Sam Ortiz (economic buyer) in parallel; assume continuity through close.",
    narrativeAfter:
      "Don't let the deal live or die with one relationship. Deepen Priya Nair's internal mandate immediately, identify the successor CTO's priorities before they're even announced, and slow the timeline rather than push urgency into a leadership vacuum.",
  },
  {
    id: "acquisition",
    prompt: "What if the company acquires another startup?",
    parsed: { entity: "Northwind Data", eventType: "M&A — acquires a smaller startup", magnitude: "Org expansion, integration underway" },
    agents: ["Financial Agent", "Relationship Agent", "Buying Intent Agent", "Strategy Agent"],
    metrics: [
      { label: "Near-term buying intent", before: "94 (Evaluating)", after: "71 (attention diverted)", trend: "down", goodDirection: "up" },
      { label: "12-month expansion potential", before: "Baseline", after: "+40% (new headcount to cover)", trend: "up", goodDirection: "up" },
      { label: "Buying committee size", before: "4 known contacts", after: "4 known + new stakeholders likely", trend: "up", goodDirection: "flat" },
      { label: "Recommended posture", before: "Push toward close", after: "Patience play, 60–90 days", trend: "flat", goodDirection: "flat" },
    ],
    narrativeBefore:
      "Push toward close — intent is high and the buying committee is stable and engaged now.",
    narrativeAfter:
      "Don't push urgency into an integration. Shift to a patience play: stay warm with the existing committee, map stakeholders arriving from the acquired company, and re-approach in 60–90 days when attention returns — the account's total addressable footprint just grew, so the wait is worth it.",
  },
];
