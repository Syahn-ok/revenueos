import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { LiteNeuralGraph } from "@/components/landing/lite-neural-graph";

export function AgentNetworkSection() {
  return (
    <section className="relative mx-auto max-w-6xl px-6 py-28">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <LiteNeuralGraph className="mx-auto h-[22rem] w-full max-w-lg" />
        </Reveal>

        <Reveal delay={0.1}>
          <p className="kicker">Not one model — a company</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tighter sm:text-4xl">
            Thirteen specialized agents,{" "}
            <span className="text-gradient">one connected reasoning system.</span>
          </h2>
          <p className="mt-4 max-w-md text-muted-foreground">
            Research, Competitor, Financial, Strategy, Critic, Fact Checker and more —
            each with its own memory, tools, and authority — arguing, verifying, and
            deciding together, the way a real revenue org would.
          </p>
          <Link href="/boardroom">
            <Button variant="outline" className="mt-7 gap-2 rounded-full">
              Watch the agents debate <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
