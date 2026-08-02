import {
  LayoutDashboard,
  Bot,
  Gavel,
  Network,
  Building2,
  FlaskConical,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
};

/**
 * Command Center and Strategy Builder were cut from the primary nav — dense,
 * overlapping heavily with Dashboard/Agent Workspace, and adding surface area
 * without adding clarity. Their routes still exist if you want them back;
 * this list is what the sidebar, mobile nav, and command palette all render
 * from, so trimming it here simplifies all three navigation surfaces at once.
 */
export const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    description: "Pipeline pulse & account priority",
  },
  {
    href: "/agents",
    label: "Agent Workspace",
    icon: Bot,
    description: "Live autonomous agent runs",
  },
  {
    href: "/boardroom",
    label: "AI Boardroom",
    icon: Gavel,
    description: "Research any company, live — the agents debate it",
  },
  {
    href: "/knowledge-graph",
    label: "Knowledge Graph",
    icon: Network,
    description: "Accounts, contacts & signals",
  },
  {
    href: "/intelligence",
    label: "Company Intelligence",
    icon: Building2,
    description: "Account dossiers & buying committees",
  },
  {
    href: "/simulation-lab",
    label: "Simulation Lab",
    icon: FlaskConical,
    description: "Forecast campaigns before launch",
  },
  {
    href: "/analytics",
    label: "Analytics",
    icon: BarChart3,
    description: "Revenue impact & attribution",
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
    description: "Org, integrations & guardrails",
  },
];
