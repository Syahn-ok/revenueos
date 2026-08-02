export type ModuleId =
  | "leadership"
  | "hiring"
  | "funding"
  | "products"
  | "news"
  | "market"
  | "technology"
  | "competitors"
  | "risk"
  | "growth"
  | "painpoints"
  | "intent";

export const MODULE_META: Record<
  ModuleId,
  { title: string; agent: string; baseAgeSec: number; color: string }
> = {
  leadership: { title: "Leadership", agent: "Relationship Agent", baseAgeSec: 240, color: "#22d3ee" },
  hiring: { title: "Hiring", agent: "Research Agent", baseAgeSec: 40, color: "#66e6a0" },
  funding: { title: "Funding", agent: "Research Agent", baseAgeSec: 5400, color: "#ffb454" },
  products: { title: "Products", agent: "Research Agent", baseAgeSec: 3200, color: "#66e6a0" },
  news: { title: "News", agent: "Research Agent", baseAgeSec: 20, color: "#ffb454" },
  market: { title: "Market Trends", agent: "Financial Agent", baseAgeSec: 900, color: "#7c6cff" },
  technology: { title: "Technology", agent: "Research Agent", baseAgeSec: 1800, color: "#9797a6" },
  competitors: { title: "Competitors", agent: "Competitor Agent", baseAgeSec: 150, color: "#ff5d9e" },
  risk: { title: "Risk", agent: "Critic Agent", baseAgeSec: 60, color: "#ff5d6c" },
  growth: { title: "Growth", agent: "Financial Agent", baseAgeSec: 2400, color: "#66e6a0" },
  painpoints: { title: "Pain Points", agent: "Strategy Agent", baseAgeSec: 300, color: "#ff5d9e" },
  intent: { title: "Buying Intent", agent: "Buying Intent Agent", baseAgeSec: 12, color: "#7c6cff" },
};

export const MODULE_ORDER: ModuleId[] = [
  "intent",
  "risk",
  "hiring",
  "news",
  "leadership",
  "competitors",
  "growth",
  "market",
  "funding",
  "products",
  "technology",
  "painpoints",
];

export const LEADERSHIP = [
  { name: "Sam Ortiz", title: "CTO", tenureMonths: 38, change: null },
  { name: "Priya Nair", title: "VP Engineering", tenureMonths: 2, change: "New hire · from Vector Health" },
  { name: "Dana Wu", title: "Staff Engineer", tenureMonths: 14, change: null },
  { name: "Jordan Vance", title: "VP Sales", tenureMonths: 1, change: "New hire · from a competitor" },
];

export const HIRING_TREND = [3, 4, 6, 5, 8, 11, 14, 18];
export const HIRING_HEADLINE = "+14 engineering roles posted in 30 days";

export const FUNDING_ROUNDS = [
  { round: "Seed", amount: "$4M", date: "2017" },
  { round: "Series A", amount: "$16M", date: "2019" },
  { round: "Series B", amount: "$35M", date: "2022" },
  { round: "Series C", amount: "$80M", date: "4 months ago" },
];

export const PRODUCTS = [
  { name: "Northwind Platform", category: "Core data pipeline" },
  { name: "Northwind Streams", category: "Real-time ingestion" },
  { name: "Northwind Studio", category: "Developer tooling" },
];

export const NEWS_ITEMS = [
  { headline: "Northwind Data raises Series C to expand platform", sentiment: "positive", time: "4mo ago" },
  { headline: "Northwind named to \"companies to watch\" list", sentiment: "positive", time: "2mo ago" },
  { headline: "Minor outage reported by customers on status page", sentiment: "negative", time: "3wk ago" },
];

export const MARKET_TREND = [40, 44, 47, 52, 58, 63, 68, 74];
export const MARKET_HEADLINE = "Data-infrastructure spend +18% YoY across Northwind's segment";

export const TECH_STACK = ["Salesforce", "HubSpot", "Segment", "Snowflake", "Looker", "Okta", "Slack", "AWS", "Datadog"];

export const COMPETITORS = [
  { name: "DataForge", threat: 82 },
  { name: "Pipeline.io", threat: 54 },
  { name: "StreamWorks", threat: 31 },
];

export const RISK_FACTORS = [
  { label: "Champion is new to role (2 months)", weight: "Medium" },
  { label: "Procurement flagged as a blocker", weight: "Medium" },
  { label: "Competitor actively evaluating (DataForge)", weight: "High" },
];
export const RISK_SCORE = 38; // lower is safer

export const GROWTH_TREND = [280, 310, 340, 365, 400, 430, 460, 480];
export const GROWTH_HEADLINE = "+22% YoY headcount growth";

export const PAIN_POINTS = [
  { label: "Manual personalization doesn't scale", severity: "High" },
  { label: "Signal data fragmented across tools", severity: "Medium" },
];

export const INTENT_TREND = [58, 61, 67, 72, 79, 85, 90, 94];
export const INTENT_SCORE = 94;
export const BUYING_STAGE = "Evaluating";
