export const REVENUE_FORECAST = [
  { month: "Mar", actual: 4.1, low: null, high: null },
  { month: "Apr", actual: 4.6, low: null, high: null },
  { month: "May", actual: 5.2, low: null, high: null },
  { month: "Jun", actual: 5.9, low: null, high: null },
  { month: "Jul", actual: 6.8, low: null, high: null },
  { month: "Aug", actual: 8.4, low: null, high: null },
  { month: "Sep", actual: null, low: 8.6, high: 10.4 },
  { month: "Oct", actual: null, low: 9.1, high: 11.8 },
  { month: "Nov", actual: null, low: 9.6, high: 13.1 },
];

export const PIPELINE_STAGES = [
  { stage: "Unaware", value: 42, count: 1240 },
  { stage: "Aware", value: 65, count: 812 },
  { stage: "Evaluating", value: 23, count: 289 },
  { stage: "Decision", value: 9.4, count: 118 },
  { stage: "Customer", value: 6.1, count: 74 },
];

export const BUYING_PROBABILITY = {
  average: 71,
  buckets: [
    { label: "0–25%", count: 210 },
    { label: "25–50%", count: 340 },
    { label: "50–75%", count: 298 },
    { label: "75–100%", count: 174 },
  ],
};

export const AI_CONFIDENCE = {
  average: 84,
  byAgent: [
    { agent: "Research", confidence: 91 },
    { agent: "Buying Intent", confidence: 88 },
    { agent: "Financial", confidence: 79 },
    { agent: "Competitor", confidence: 82 },
    { agent: "Strategy", confidence: 76 },
    { agent: "Negotiation", confidence: 68 },
  ],
};

export const TOP_DEALS = [
  { account: "Northwind Data", value: "$180K", stage: "Evaluating", trend: "up" as const },
  { account: "Halo Robotics", value: "$142K", stage: "Decision", trend: "up" as const },
  { account: "Vector Health", value: "$96K", stage: "Aware", trend: "flat" as const },
  { account: "Ionic Freight", value: "$88K", stage: "Evaluating", trend: "down" as const },
  { account: "Lumen Analytics", value: "$204K", stage: "Customer", trend: "up" as const },
];

export type Threat = {
  id: string;
  label: string;
  type: "competitor" | "risk";
  severity: number; // 0-100, drives radius from center (higher = closer/more urgent)
  angle: number; // degrees
};

export const THREATS: Threat[] = [
  { id: "t1", label: "Microsoft — price entry", type: "competitor", severity: 91, angle: 20 },
  { id: "t2", label: "DataForge — active eval", type: "competitor", severity: 78, angle: 95 },
  { id: "t3", label: "Pipeline.io — dormant", type: "competitor", severity: 30, angle: 150 },
  { id: "t4", label: "CTO succession risk", type: "risk", severity: 68, angle: 210 },
  { id: "t5", label: "Procurement blocker", type: "risk", severity: 45, angle: 260 },
  { id: "t6", label: "StreamWorks — dormant", type: "competitor", severity: 18, angle: 320 },
];

export const COMPETITOR_MOVEMENTS = [
  { competitor: "Microsoft", event: "Launched a lower-priced tier targeting mid-market", time: "2h ago", impact: "high" as const },
  { competitor: "DataForge", event: "Entered active evaluation on 3 accounts in our pipeline", time: "6h ago", impact: "high" as const },
  { competitor: "Pipeline.io", event: "Lost 2 renewal deals — churn signal detected", time: "1d ago", impact: "low" as const },
  { competitor: "StreamWorks", event: "No activity detected in 45 days", time: "1d ago", impact: "low" as const },
];

export const AGENT_STATUS = [
  { name: "CEO Agent", division: "Executive", status: "active" as const },
  { name: "Research Agent", division: "Intelligence", status: "active" as const },
  { name: "Competitor Agent", division: "Intelligence", status: "active" as const },
  { name: "Financial Agent", division: "Intelligence", status: "idle" as const },
  { name: "Relationship Agent", division: "Intelligence", status: "active" as const },
  { name: "Buying Intent Agent", division: "Intelligence", status: "active" as const },
  { name: "Strategy Agent", division: "Strategy", status: "active" as const },
  { name: "Planner Agent", division: "Strategy", status: "idle" as const },
  { name: "Simulation Agent", division: "Strategy", status: "idle" as const },
  { name: "Negotiation Agent", division: "Strategy", status: "idle" as const },
  { name: "Execution Agent", division: "Execution", status: "active" as const },
  { name: "Critic Agent", division: "Governance", status: "attention" as const },
  { name: "Fact Checker", division: "Governance", status: "active" as const },
];

export const STRATEGY_TIMELINE = [
  { date: "Aug 14", label: "Discovery call completed", account: "Northwind Data", type: "past" as const },
  { date: "Aug 21", label: "Board decision: accelerate, cost-efficiency angle", account: "Northwind Data", type: "past" as const },
  { date: "Aug 25", label: "First-touch email scheduled", account: "Northwind Data", type: "upcoming" as const },
  { date: "Sep 02", label: "Executive proof-of-value review", account: "Northwind Data", type: "upcoming" as const },
  { date: "Sep 10", label: "Renewal window opens", account: "Lumen Analytics", type: "upcoming" as const },
  { date: "Sep 18", label: "Procurement review expected", account: "Halo Robotics", type: "upcoming" as const },
];

export const TOP_ACCOUNTS = [
  { name: "Northwind Data", icp: 94, stage: "Evaluating", risk: 38 },
  { name: "Halo Robotics", icp: 91, stage: "Decision", risk: 44 },
  { name: "Vector Health", icp: 87, stage: "Aware", risk: 22 },
  { name: "Lumen Analytics", icp: 79, stage: "Customer", risk: 15 },
];

export const KG_MINI_NODES = [
  { id: "acct", label: "Northwind Data", x: 50, y: 50, kind: "company" },
  { id: "c1", label: "Priya Nair", x: 22, y: 24, kind: "employee" },
  { id: "c2", label: "Sam Ortiz", x: 78, y: 22, kind: "employee" },
  { id: "deal", label: "Deal", x: 50, y: 18, kind: "deal" },
  { id: "comp", label: "Microsoft", x: 82, y: 68, kind: "company" },
  { id: "sig", label: "Signal", x: 18, y: 70, kind: "signal" },
];
export const KG_MINI_EDGES = [
  ["c1", "acct"], ["c2", "acct"], ["deal", "acct"], ["comp", "deal"], ["sig", "acct"],
];

// 7 days x 6 three-hour buckets, 0-100 engagement intensity
export const HEATMAP: number[][] = [
  [10, 22, 55, 80, 62, 20],
  [8, 30, 60, 88, 70, 25],
  [12, 28, 58, 92, 75, 30],
  [15, 35, 65, 95, 80, 35],
  [20, 40, 70, 90, 85, 45],
  [30, 20, 35, 40, 38, 60],
  [18, 12, 20, 25, 22, 40],
];
export const HEATMAP_ROWS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const HEATMAP_COLS = ["00", "04", "08", "12", "16", "20"];
