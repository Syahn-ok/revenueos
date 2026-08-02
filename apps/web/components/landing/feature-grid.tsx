import Link from "next/link";
import {
  LayoutDashboard,
  Bot,
  Gavel,
  Network,
  Building2,
  FlaskConical,
  BarChart3,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { TiltCard } from "@/components/motion/tilt-card";

const FEATURES: { href: string; title: string; description: string; icon: LucideIcon }[] = [
  {
    href: "/boardroom",
    title: "AI Boardroom",
    description: "Type in any company — the agents research it live and debate the strategy in real time.",
    icon: Gavel,
  },
  {
    href: "/dashboard",
    title: "Dashboard",
    description: "The pulse of every account, agent and dollar of pipeline in one view.",
    icon: LayoutDashboard,
  },
  {
    href: "/agents",
    title: "Agent Workspace",
    description: "Watch autonomous workflows execute in real time, approve what matters.",
    icon: Bot,
  },
  {
    href: "/knowledge-graph",
    title: "Knowledge Graph",
    description: "Accounts, contacts, signals and content — modeled as living relationships.",
    icon: Network,
  },
  {
    href: "/intelligence",
    title: "Company Intelligence",
    description: "A living digital twin per account, rebuilt continuously by the agent company.",
    icon: Building2,
  },
  {
    href: "/simulation-lab",
    title: "Simulation Lab",
    description: "Ask what-if, and watch the entire strategy recalculate before you commit.",
    icon: FlaskConical,
  },
  {
    href: "/analytics",
    title: "Analytics",
    description: "Revenue impact and channel attribution across every agent-driven touch.",
    icon: BarChart3,
  },
];

export function FeatureGrid() {
  return (
    <section id="platform" className="relative mx-auto max-w-6xl px-6 py-28">
      <Reveal className="mx-auto max-w-xl text-center">
        <p className="kicker">The platform</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tighter sm:text-4xl">
          A focused platform.{" "}
          <span className="text-gradient">Not eleven disconnected tools.</span>
        </h2>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <Reveal key={f.href} delay={i * 0.05}>
            <Link href={f.href} className="group block h-full">
              <TiltCard className="group h-full p-6" floating floatDelay={i * 0.3}>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet/20 to-cyan/20">
                  <f.icon className="h-5 w-5 text-cyan" strokeWidth={1.5} />
                </div>
                <h3 className="mt-5 font-semibold tracking-tight">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.description}</p>
              </TiltCard>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
