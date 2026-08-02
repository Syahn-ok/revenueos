import {
  Zap,
  GitBranch,
  Mail,
  UserPlus,
  Timer,
  ShieldCheck,
  Gauge,
  type LucideIcon,
} from "lucide-react";

export type BlockKind =
  | "trigger"
  | "condition"
  | "email"
  | "linkedin"
  | "wait"
  | "approval"
  | "score";

export const PALETTE: { kind: BlockKind; label: string; icon: LucideIcon }[] = [
  { kind: "trigger", label: "Trigger", icon: Zap },
  { kind: "condition", label: "Condition", icon: GitBranch },
  { kind: "score", label: "Score check", icon: Gauge },
  { kind: "email", label: "Send email", icon: Mail },
  { kind: "linkedin", label: "LinkedIn touch", icon: UserPlus },
  { kind: "wait", label: "Wait", icon: Timer },
  { kind: "approval", label: "Human approval", icon: ShieldCheck },
];

export type PlaybookStep = {
  id: string;
  kind: BlockKind;
  title: string;
  detail: string;
};

export const STEPS: PlaybookStep[] = [
  { id: "s1", kind: "trigger", title: "Account enters Tier 1", detail: "ICP score crosses 85 and buying stage ≠ customer" },
  { id: "s2", kind: "score", title: "Check engagement recency", detail: "Any signal in the last 14 days?" },
  { id: "s3", kind: "email", title: "Send personalized first-touch", detail: "Content Agent drafts from persona + latest signal" },
  { id: "s4", kind: "wait", title: "Wait 3 business days", detail: "Pause unless a reply or meeting is detected" },
  { id: "s5", kind: "approval", title: "Human approval required", detail: "Before any LinkedIn outreach to VP+ contacts" },
  { id: "s6", kind: "linkedin", title: "LinkedIn connection + message", detail: "Outreach Agent, champion persona only" },
];

export const KIND_META: Record<BlockKind, { icon: LucideIcon; color: string }> = {
  trigger: { icon: Zap, color: "#ffb454" },
  condition: { icon: GitBranch, color: "#22d3ee" },
  score: { icon: Gauge, color: "#22d3ee" },
  email: { icon: Mail, color: "#7c6cff" },
  linkedin: { icon: UserPlus, color: "#7c6cff" },
  wait: { icon: Timer, color: "#9797a6" },
  approval: { icon: ShieldCheck, color: "#ff5d9e" },
};
