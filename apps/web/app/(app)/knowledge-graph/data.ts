export type Category =
  | "company"
  | "employee"
  | "product"
  | "funding"
  | "news"
  | "email"
  | "meeting"
  | "deal"
  | "linkedin"
  | "technology"
  | "painpoint"
  | "signal";

export type GraphNode = {
  id: string;
  label: string;
  category: Category;
  sub: string;
  ring: 0 | 1 | 2 | 3 | 4;
  /** Type-specific fields shown in the inspector panel. */
  detail: Record<string, string>;
  x: number;
  y: number;
};

export type GraphEdge = { from: string; to: string; relation: string; derived?: boolean };

export const CATEGORY_META: Record<Category, { label: string; color: string }> = {
  company: { label: "Company", color: "#7c6cff" },
  employee: { label: "Employee", color: "#22d3ee" },
  product: { label: "Product", color: "#66e6a0" },
  funding: { label: "Funding", color: "#ffb454" },
  news: { label: "News", color: "#ffb454" },
  email: { label: "Email", color: "#f4f4f7" },
  meeting: { label: "Meeting", color: "#f4f4f7" },
  deal: { label: "CRM / Deal", color: "#7c6cff" },
  linkedin: { label: "LinkedIn", color: "#22d3ee" },
  technology: { label: "Technology Stack", color: "#9797a6" },
  painpoint: { label: "Pain Point", color: "#ff5d9e" },
  signal: { label: "Signal (derived)", color: "#ff5d9e" },
};

// Node metadata — ring assignment drives layout (see ringPositions below):
// 0 = the deal at the center · 1 = companies + people · 2 = offerings + stack
// 3 = raw evidence (funding/news/comms) · 4 = derived insight (pain points/signals)
const RAW_NODES: Omit<GraphNode, "x" | "y">[] = [
  {
    id: "deal_1",
    label: "Enterprise Plan",
    category: "deal",
    sub: "$180K ARR · Evaluating",
    ring: 0,
    detail: { Stage: "Evaluating", Amount: "$180,000 ARR", "Close date": "Q4 2026", Owner: "Ava Chen" },
  },

  { id: "company_target", label: "Northwind Data", category: "company", sub: "Target account · ICP 94", ring: 1,
    detail: { Role: "Target account", Industry: "Data infrastructure", Employees: "480", "ICP score": "94" } },
  { id: "company_competitor", label: "DataForge", category: "company", sub: "Competitor · active in deal", ring: 1,
    detail: { Role: "Competitor", "Active on this deal": "Yes", Positioning: "Lower-cost, weaker orchestration" } },

  { id: "employee_priya", label: "Priya Nair", category: "employee", sub: "VP Engineering · Champion", ring: 1,
    detail: { Title: "VP Engineering", Persona: "Champion", Side: "Customer", "Prior company": "Vector Health (closed-won)" } },
  { id: "employee_sam", label: "Sam Ortiz", category: "employee", sub: "CTO · Economic Buyer", ring: 1,
    detail: { Title: "CTO", Persona: "Economic buyer", Side: "Customer" } },
  { id: "employee_dana", label: "Dana Wu", category: "employee", sub: "Staff Engineer · Influencer", ring: 1,
    detail: { Title: "Staff Engineer", Persona: "Influencer", Side: "Customer", "Reports to": "Priya Nair" } },
  { id: "employee_marcus", label: "Marcus Lee", category: "employee", sub: "Procurement · Blocker", ring: 1,
    detail: { Title: "Procurement Lead", Persona: "Blocker", Side: "Customer", "Reports to": "Sam Ortiz" } },
  { id: "employee_ava", label: "Ava Chen", category: "employee", sub: "Enterprise AE · Deal owner", ring: 1,
    detail: { Title: "Enterprise AE", Persona: "Internal", Side: "Internal (RevenueOS)" } },

  { id: "product_their", label: "Northwind Platform", category: "product", sub: "Their offering", ring: 2,
    detail: { Owner: "Northwind Data (account)", Category: "Data pipeline tooling" } },
  { id: "product_ours", label: "RevenueOS Enterprise", category: "product", sub: "Our offering", ring: 2,
    detail: { Owner: "RevenueOS (vendor)", Category: "Autonomous ABM platform" } },
  { id: "tech_salesforce", label: "Salesforce", category: "technology", sub: "CRM", ring: 2, detail: { Category: "CRM" } },
  { id: "tech_snowflake", label: "Snowflake", category: "technology", sub: "Data warehouse", ring: 2, detail: { Category: "Data warehouse" } },
  { id: "tech_aws", label: "AWS", category: "technology", sub: "Cloud infra", ring: 2, detail: { Category: "Cloud infrastructure" } },
  { id: "tech_segment", label: "Segment", category: "technology", sub: "CDP", ring: 2, detail: { Category: "Customer data platform" } },

  { id: "funding_1", label: "Series C · $80M", category: "funding", sub: "Raised 4 months ago", ring: 3,
    detail: { Round: "Series C", Amount: "$80,000,000", Investors: "Index, Bessemer" } },
  { id: "news_1", label: "Series C press coverage", category: "news", sub: "TechCrunch · 4 months ago", ring: 3,
    detail: { Headline: "Northwind Data raises Series C to expand platform", Source: "TechCrunch", Sentiment: "Positive" } },
  { id: "email_1", label: "Re: revenue orchestration demo", category: "email", sub: "Thread · 3 messages", ring: 3,
    detail: { Direction: "Inbound reply", From: "Priya Nair", "Regarding": "Enterprise Plan" } },
  { id: "meeting_1", label: "Discovery call", category: "meeting", sub: "Aug 14 · 45 min", ring: 3,
    detail: { Attendees: "Priya Nair, Sam Ortiz, Ava Chen", Outcome: "Champion confirmed, pain points surfaced" } },
  { id: "linkedin_1", label: "Priya changed jobs", category: "linkedin", sub: "62 days ago", ring: 3,
    detail: { Type: "Job change", Text: "Joined Northwind Data as VP Engineering" } },
  { id: "linkedin_2", label: "Hiring surge", category: "linkedin", sub: "+14 eng roles posted", ring: 3,
    detail: { Type: "Hiring signal", Text: "14 new engineering roles posted in 30 days" } },

  { id: "painpoint_1", label: "Manual personalization doesn't scale", category: "painpoint", sub: "Severity: High", ring: 4,
    detail: { Severity: "High", "First seen": "Discovery call, Aug 14" } },
  { id: "painpoint_2", label: "Signal data fragmented across tools", category: "painpoint", sub: "Severity: Medium", ring: 4,
    detail: { Severity: "Medium", "First seen": "Email thread" } },
  { id: "signal_1", label: "Intent surge · revenue orchestration", category: "signal", sub: "Strength 92", ring: 4,
    detail: { Strength: "92", "Computed from": "News + LinkedIn activity" } },
  { id: "signal_2", label: "Hiring + funding surge", category: "signal", sub: "Strength 78", ring: 4,
    detail: { Strength: "78", "Computed from": "LinkedIn activity + Funding round" } },
];

export const EDGES: GraphEdge[] = [
  { from: "company_target", to: "deal_1", relation: "HAS_OPPORTUNITY" },
  { from: "deal_1", to: "employee_ava", relation: "OWNED_BY" },
  { from: "deal_1", to: "employee_priya", relation: "INVOLVES" },
  { from: "deal_1", to: "employee_sam", relation: "INVOLVES" },
  { from: "deal_1", to: "employee_dana", relation: "INVOLVES" },
  { from: "deal_1", to: "employee_marcus", relation: "INVOLVES" },
  { from: "deal_1", to: "company_competitor", relation: "EVALUATING" },

  { from: "employee_priya", to: "company_target", relation: "WORKS_AT" },
  { from: "employee_sam", to: "company_target", relation: "WORKS_AT" },
  { from: "employee_dana", to: "company_target", relation: "WORKS_AT" },
  { from: "employee_marcus", to: "company_target", relation: "WORKS_AT" },
  { from: "employee_dana", to: "employee_priya", relation: "REPORTS_TO" },
  { from: "employee_marcus", to: "employee_sam", relation: "REPORTS_TO" },

  { from: "company_target", to: "product_their", relation: "OFFERS" },
  { from: "product_their", to: "tech_aws", relation: "BUILT_WITH" },
  { from: "product_ours", to: "tech_aws", relation: "BUILT_WITH" },
  { from: "company_target", to: "tech_salesforce", relation: "USES" },
  { from: "company_target", to: "tech_snowflake", relation: "USES" },
  { from: "company_target", to: "tech_aws", relation: "USES" },
  { from: "company_target", to: "tech_segment", relation: "USES" },

  { from: "company_target", to: "funding_1", relation: "RAISED" },
  { from: "company_target", to: "news_1", relation: "MENTIONED_IN" },
  { from: "company_target", to: "company_competitor", relation: "COMPETES_WITH" },

  { from: "company_target", to: "painpoint_1", relation: "HAS_PAIN_POINT" },
  { from: "company_target", to: "painpoint_2", relation: "HAS_PAIN_POINT" },
  { from: "painpoint_1", to: "meeting_1", relation: "EVIDENCED_BY", derived: true },
  { from: "painpoint_2", to: "email_1", relation: "EVIDENCED_BY", derived: true },
  { from: "painpoint_1", to: "product_ours", relation: "ADDRESSED_BY" },
  { from: "painpoint_2", to: "product_ours", relation: "ADDRESSED_BY" },

  { from: "employee_priya", to: "email_1", relation: "SENT" },
  { from: "employee_ava", to: "email_1", relation: "RECEIVED" },
  { from: "email_1", to: "deal_1", relation: "REGARDING" },
  { from: "email_1", to: "painpoint_2", relation: "MENTIONS" },

  { from: "employee_priya", to: "meeting_1", relation: "ATTENDED" },
  { from: "employee_sam", to: "meeting_1", relation: "ATTENDED" },
  { from: "employee_ava", to: "meeting_1", relation: "ATTENDED" },
  { from: "meeting_1", to: "deal_1", relation: "REGARDING" },
  { from: "meeting_1", to: "painpoint_1", relation: "DISCUSSED" },

  { from: "employee_priya", to: "linkedin_1", relation: "HAS_ACTIVITY" },
  { from: "company_target", to: "linkedin_2", relation: "HAS_ACTIVITY" },

  { from: "signal_1", to: "news_1", relation: "DERIVED_FROM", derived: true },
  { from: "signal_1", to: "linkedin_1", relation: "DERIVED_FROM", derived: true },
  { from: "signal_2", to: "linkedin_2", relation: "DERIVED_FROM", derived: true },
  { from: "signal_2", to: "funding_1", relation: "DERIVED_FROM", derived: true },
];

function ringPositions(ids: string[], radius: number, startDeg = -90) {
  const positions: Record<string, { x: number; y: number }> = {};
  const n = ids.length;
  ids.forEach((id, i) => {
    const angle = ((startDeg + (360 / Math.max(n, 1)) * i) * Math.PI) / 180;
    positions[id] = {
      x: 50 + radius * Math.cos(angle),
      y: 50 + radius * Math.sin(angle) * 0.82,
    };
  });
  return positions;
}

// Ring 3 and ring 4 used to sit only 2 units apart (45 vs 47) — at that
// distance their labels collided regardless of angular spacing. Each ring
// now gets real separation, and ring 4 (fewer nodes, spread over a full
// circle) sits meaningfully further out than ring 3 instead of just barely.
const RING_RADIUS = [0, 19, 30, 38, 49];

const positionsByRing = [0, 1, 2, 3, 4].reduce<Record<string, { x: number; y: number }>>(
  (acc, ring) => {
    const idsInRing = RAW_NODES.filter((n) => n.ring === ring).map((n) => n.id);
    // Insight ring (4) is offset 45deg from the evidence ring (3) so derived
    // nodes visually sit "between" the evidence spokes they point back to.
    const startDeg = ring === 4 ? -90 + 30 : -90;
    return { ...acc, ...ringPositions(idsInRing, RING_RADIUS[ring], startDeg) };
  },
  {}
);

export const NODES: GraphNode[] = RAW_NODES.map((n) => ({
  ...n,
  ...positionsByRing[n.id],
}));
