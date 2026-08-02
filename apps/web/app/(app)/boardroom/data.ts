import {
  Crown,
  BrainCircuit,
  Landmark,
  Swords,
  ShieldQuestion,
  BadgeCheck,
  type LucideIcon,
} from "lucide-react";
import type { SeatId, Turn } from "@/lib/boardroom-types";

export type { SeatId, TurnType, Turn, CompanySummary, BoardroomResponse } from "@/lib/boardroom-types";

export type Seat = {
  id: SeatId;
  name: string;
  role: string;
  color: string;
  icon: LucideIcon;
  x: number; // percentage position on the stage
  y: number;
};

export const SEATS: Seat[] = [
  { id: "ceo", name: "CEO Agent", role: "Chair", color: "#f4c76a", icon: Crown, x: 50, y: 10 },
  { id: "research", name: "Research Agent", role: "Intelligence", color: "#7c6cff", icon: BrainCircuit, x: 16, y: 32 },
  { id: "competitor", name: "Competitor Agent", role: "Intelligence", color: "#ff5d9e", icon: Swords, x: 12, y: 62 },
  { id: "factchecker", name: "Fact Checker", role: "Governance", color: "#66e6a0", icon: BadgeCheck, x: 22, y: 88 },
  { id: "financial", name: "Financial Agent", role: "Intelligence", color: "#ffb454", icon: Landmark, x: 84, y: 32 },
  { id: "critic", name: "Critic Agent", role: "Governance", color: "#22d3ee", icon: ShieldQuestion, x: 78, y: 62 },
];

/** Used only when no GEMINI_API_KEY is configured (or the live call
 *  fails) — so the page still demos convincingly offline, clearly labeled
 *  as the offline example rather than presented as a live result. */
export const FALLBACK_TOPIC = "Northwind Data — accelerate now, or hold?";

export const FALLBACK_TRANSCRIPT: Turn[] = [
  {
    speaker: "ceo",
    type: "opens",
    text: "The board is convened. Northwind Data: Microsoft entered at a lower price point and Sam Ortiz's succession is unresolved. Research — what do we know?",
  },
  {
    speaker: "research",
    type: "presents",
    text: "Northwind's engineering org has grown 22% year-over-year, they closed a Series C four months ago, and Priya Nair — a champion from a prior win — has been in seat for 62 days. Intent score sits at 94.",
  },
  {
    speaker: "financial",
    type: "argues",
    text: "Projected ARR is $180K, but the AWS pricing shock lowers our anchor to roughly $150K. Win probability actually ticks up to 71% if we lead with a cost-efficiency angle instead of pure migration value.",
  },
  {
    speaker: "competitor",
    type: "argues",
    text: "Microsoft's entry changes the calculus more than a cost angle fixes. Their price point is 25 points below list — if we don't respond on value depth now, DataForge and Microsoft both get a runway to anchor the committee before we do.",
  },
  {
    speaker: "critic",
    type: "challenges",
    text: "That assumes the committee weighs price before proof. Sam Ortiz's departure risk is the bigger unknown — if the economic buyer changes, no pricing argument survives a stalled champion. Where's the evidence this is actually urgent, versus reactive?",
  },
  {
    speaker: "factchecker",
    type: "verifies",
    text: "Verifying: the funding-round and hiring-surge figures trace to two independent sources — confirmed. The claim that \"Microsoft is actively evaluated by Northwind\" has one weak, unconfirmed source. That specific claim does not clear the grounding bar — recommend we don't lead with it externally.",
  },
  {
    speaker: "competitor",
    type: "rebuts",
    text: "Fair — I'll withdraw the direct claim. The threat model still holds on pricing pressure alone, and that part is sourced and confirmed.",
  },
  {
    speaker: "research",
    type: "presents",
    text: "Agreed. And Priya Nair's mandate has grown since the org expansion — she now has budget authority she didn't have 60 days ago.",
  },
  {
    speaker: "critic",
    type: "concedes",
    text: "That changes it. A champion-led push with a verified cost angle is defensible. I'll drop the objection, provided the timeline stays realistic — not compressed just to beat a competitor's headline.",
  },
  {
    speaker: "financial",
    type: "argues",
    text: "Recommend anchoring at $150K with a phased proof-of-value over 30 days, not the original 45 — enough compression to matter, not enough to look reactive.",
  },
  {
    speaker: "ceo",
    type: "decides",
    text: "Decision: proceed now, led by Priya Nair, cost-efficiency narrative, $150K anchor, 30-day proof-of-value. The Microsoft claim is cleared for internal strategy only — not client-facing material. Execution Agent — draft the first-touch email for approval.",
  },
];
