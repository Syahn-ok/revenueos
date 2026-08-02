import { Reveal } from "@/components/motion/reveal";
import { LiteGlobe } from "@/components/landing/lite-globe";

const STATS = [
  { label: "Accounts monitored", value: "312" },
  { label: "Time zones covered", value: "24" },
  { label: "Signals ingested / day", value: "48K" },
];

export function GlobalScale() {
  return (
    <section className="relative mx-auto max-w-6xl px-6 py-28">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <p className="kicker">Global scale</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tighter sm:text-4xl">
            Every account, every region,{" "}
            <span className="text-gradient">one operating view.</span>
          </h2>
          <p className="mt-4 max-w-md text-muted-foreground">
            RevenueOS doesn&rsquo;t stop watching when a rep logs off. Signals, news, and
            buying-committee changes are ingested continuously across every market you
            sell into.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-semibold tabular-nums">{s.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <LiteGlobe className="mx-auto h-[26rem] w-full max-w-md" />
        </Reveal>
      </div>
    </section>
  );
}
