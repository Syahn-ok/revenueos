import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";

export function ClosingCta() {
  return (
    <section className="relative mx-auto max-w-5xl px-6 py-32 text-center">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-[140px]"
        style={{ background: "var(--violet)" }}
        aria-hidden
      />
      <Reveal>
        <p className="kicker">Ready when you are</p>
        <h2 className="mx-auto mt-4 max-w-2xl text-balance text-4xl font-semibold tracking-tighter sm:text-5xl">
          Let your pipeline{" "}
          <span className="text-gradient">build itself.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-md text-muted-foreground">
          Deploy your first autonomous account workflow in under fifteen minutes.
        </p>
        <div className="mt-9 flex justify-center gap-3">
          <Link href="/dashboard">
            <Button size="lg" className="gap-2 rounded-full bg-gradient-to-r from-violet to-cyan px-7 text-background hover:opacity-90">
              Enter the platform <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
