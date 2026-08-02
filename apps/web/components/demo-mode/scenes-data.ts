import {
  Crown,
  BrainCircuit,
  Landmark,
  Swords,
  ShieldQuestion,
  BadgeCheck,
  Compass,
  Send,
  type LucideIcon,
} from "lucide-react";

export const DEMO_AGENTS: { name: string; icon: LucideIcon; color: string }[] = [
  { name: "CEO Agent", icon: Crown, color: "#f4c76a" },
  { name: "Research Agent", icon: BrainCircuit, color: "#7c6cff" },
  { name: "Financial Agent", icon: Landmark, color: "#ffb454" },
  { name: "Competitor Agent", icon: Swords, color: "#ff5d9e" },
  { name: "Critic Agent", icon: ShieldQuestion, color: "#22d3ee" },
  { name: "Fact Checker", icon: BadgeCheck, color: "#66e6a0" },
  { name: "Strategy Agent", icon: Compass, color: "#7c6cff" },
  { name: "Execution Agent", icon: Send, color: "#22d3ee" },
];

export const DEMO_DOSSIER_FIELDS = [
  { label: "Company", value: "Northwind Data" },
  { label: "Industry", value: "Data infrastructure" },
  { label: "Founded", value: "2016" },
  { label: "Employees", value: "480 (+22% YoY)" },
  { label: "Funding", value: "Series C · $80M" },
  { label: "Tech stack", value: "Salesforce, Snowflake, AWS" },
];

export const DEMO_GRAPH_NODES = [
  { id: "acct", label: "Northwind Data", x: 50, y: 50 },
  { id: "priya", label: "Priya Nair", x: 22, y: 26 },
  { id: "sam", label: "Sam Ortiz", x: 78, y: 24 },
  { id: "deal", label: "Deal", x: 50, y: 14 },
  { id: "signal", label: "Intent Signal", x: 16, y: 70 },
  { id: "comp", label: "Microsoft", x: 84, y: 72 },
  { id: "pain", label: "Pain Point", x: 50, y: 86 },
];
export const DEMO_GRAPH_EDGES: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
];

export const DEMO_BOARDROOM_TURNS = [
  { speaker: "Research Agent", color: "#7c6cff", text: "Intent score is 94 — champion Priya Nair has budget authority as of this month." },
  { speaker: "Competitor Agent", color: "#ff5d9e", text: "Microsoft entered at 25 points below list. We need a value response, not just price." },
  { speaker: "Critic Agent", color: "#22d3ee", text: "Where's the evidence this is urgent versus reactive?" },
  { speaker: "CEO Agent", color: "#f4c76a", text: "Decision: proceed now, cost-efficiency narrative, 30-day proof-of-value." },
];

export const DEMO_SIMULATION = { pipeline: "$150K", meetings: 18, confidence: 92 };

export const DEMO_TWIN_TILES = [
  { label: "Buying Intent", value: "94" },
  { label: "Risk", value: "38" },
  { label: "Growth", value: "+22%" },
  { label: "Competitors", value: "3 active" },
];

export const DEMO_STRATEGY_STEPS = [
  "Champion-led outreach — Priya Nair",
  "Cost-efficiency narrative, $150K anchor",
  "30-day phased proof-of-value",
  "Human approval before first send",
];

export const DEMO_OUTREACH_EMAIL = `Hi Priya,

Congrats on the team's growth this year — 14 new engineering roles is no small feat.

Given the shift in your infrastructure costs, I wanted to share how teams like yours are cutting personalization overhead while actually tightening spend...`;

export const DEMO_SUMMARY = [
  { label: "ICP score", value: "94" },
  { label: "Northwind deal value", value: "$150K" },
  { label: "Win probability", value: "71%" },
  { label: "Time to first touch", value: "30 min" },
];
