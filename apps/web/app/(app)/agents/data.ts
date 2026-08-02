export const WORKFLOW_STAGES = [
  "Discover",
  "Research",
  "Score",
  "Plan",
  "Draft",
  "Compliance",
  "Approval",
  "Sequence",
  "Monitor",
] as const;

export type AgentRun = {
  id: string;
  account: string;
  stage: (typeof WORKFLOW_STAGES)[number];
  status: "running" | "paused" | "needs_attention" | "completed";
  agent: string;
  startedAt: string;
  messages: { sender: string; intent: string; detail: string; time: string }[];
};

export const AGENT_RUNS: AgentRun[] = [
  {
    id: "run_8841",
    account: "Northwind Data",
    stage: "Draft",
    status: "running",
    agent: "Content Agent",
    startedAt: "14 min ago",
    messages: [
      { sender: "orchestrator", intent: "workflow.started", detail: "Account promoted to Tier 1 — ICP score 94", time: "14m ago" },
      { sender: "research_agent", intent: "account.dossier.ready", detail: "Dossier compiled: 6 signals, 3 tech-stack matches", time: "12m ago" },
      { sender: "scoring_agent", intent: "score.updated", detail: "Buying stage inferred: Evaluating (0.88 confidence)", time: "10m ago" },
      { sender: "content_agent", intent: "content.draft.started", detail: "Drafting first-touch email for VP Engineering persona", time: "3m ago" },
    ],
  },
  {
    id: "run_8839",
    account: "Halo Robotics",
    stage: "Approval",
    status: "needs_attention",
    agent: "Compliance Agent",
    startedAt: "38 min ago",
    messages: [
      { sender: "content_agent", intent: "content.draft.ready", detail: "3 sequence assets drafted for buying committee", time: "22m ago" },
      { sender: "compliance_agent", intent: "compliance.flag", detail: "Flagged competitor mention in asset #2 — needs human review", time: "9m ago" },
      { sender: "orchestrator", intent: "workflow.paused", detail: "Waiting on human approval before sequencing", time: "9m ago" },
    ],
  },
  {
    id: "run_8830",
    account: "Vector Health",
    stage: "Sequence",
    status: "running",
    agent: "Outreach Agent",
    startedAt: "1h 12m ago",
    messages: [
      { sender: "outreach_agent", intent: "sequence.step.sent", detail: "LinkedIn touch sent to Dir. of Ops", time: "51m ago" },
      { sender: "outreach_agent", intent: "sequence.step.scheduled", detail: "Follow-up email scheduled for +2 days", time: "50m ago" },
    ],
  },
  {
    id: "run_8822",
    account: "Ionic Freight",
    stage: "Monitor",
    status: "running",
    agent: "Orchestrator",
    startedAt: "3h ago",
    messages: [
      { sender: "orchestrator", intent: "workflow.monitoring", detail: "Watching for engagement signal — 2 opens, 0 replies", time: "1h ago" },
    ],
  },
  {
    id: "run_8801",
    account: "Lumen Analytics",
    stage: "Monitor",
    status: "completed",
    agent: "Orchestrator",
    startedAt: "yesterday",
    messages: [
      { sender: "orchestrator", intent: "workflow.completed", detail: "Meeting booked with Economic Buyer — handed to AE", time: "yesterday" },
    ],
  },
];
