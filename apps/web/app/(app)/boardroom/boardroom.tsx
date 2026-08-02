"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Play,
  Pause,
  RotateCcw,
  Gavel,
  Search,
  Loader2,
  AlertCircle,
  BrainCircuit,
  ArrowRight,
  MessageCircle,
  Send,
  BookOpenCheck,
  ExternalLink,
  Newspaper,
} from "lucide-react";
import { useTimeouts } from "@/hooks/use-timeouts";
import { useActiveCompany } from "@/components/providers/active-company-context";
import { RadialGauge } from "@/components/shared/gauges";
import { SEATS, FALLBACK_TRANSCRIPT, FALLBACK_TOPIC, type SeatId, type TurnType, type Turn, type CompanySummary } from "./data";
import type { BoardroomResponse, RealCompanyData, NewsSentiment } from "@/lib/boardroom-types";

const TURN_DELAY = 3400;
const START_DELAY = 700;

const TYPE_LABEL: Record<TurnType, string> = {
  opens: "Opening",
  presents: "Presents",
  argues: "Argues",
  challenges: "Challenges",
  verifies: "Verifies",
  rebuts: "Rebuts",
  concedes: "Concedes",
  decides: "Final decision",
};

const EXAMPLES = ["Northwind Data (your tracked account)", "Stripe", "Notion", "Figma"];

function seatById(id: SeatId) {
  return SEATS.find((s) => s.id === id)!;
}

function SpeakingBars({ color }: { color: string }) {
  return (
    <span className="flex h-3 items-end gap-0.5" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="w-0.5 rounded-full"
          style={{
            background: color,
            height: "100%",
            animation: `eq-bounce ${0.6 + i * 0.12}s ease-in-out infinite`,
            animationDelay: `${i * 0.08}s`,
          }}
        />
      ))}
    </span>
  );
}

type Mode = "idle" | "loading" | "error" | "playing";
type Session = {
  company: string;
  topic: string;
  summary: CompanySummary | null;
  turns: Turn[];
  isLive: boolean;
  real?: RealCompanyData;
  newsSentiment?: NewsSentiment[];
};

export function Boardroom() {
  const [mode, setMode] = useState<Mode>("idle");
  const [company, setCompany] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [turnIndex, setTurnIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [qa, setQa] = useState<{ question: string; speaker: SeatId; text: string }[]>([]);
  const { after, clearAll } = useTimeouts();
  const { setActiveCompany } = useActiveCompany();
  const scrollRef = useRef<HTMLDivElement>(null);

  const turns = session?.turns ?? [];
  const activeSpeaker: SeatId | null = turnIndex > 0 ? turns[turnIndex - 1]?.speaker ?? null : null;
  const done = turnIndex >= turns.length;
  const thinkingSpeaker: SeatId | null = playing && !done ? turns[turnIndex]?.speaker ?? null : null;
  const spokenSeats = new Set(turns.slice(0, turnIndex).map((t) => t.speaker));

  function scheduleNext(index: number, total: number) {
    if (index >= total) {
      setPlaying(false);
      return;
    }
    after(TURN_DELAY, () => {
      setTurnIndex(index + 1);
      scheduleNext(index + 1, total);
    });
  }

  function startSession(next: Session) {
    clearAll();
    setSession(next);
    setTurnIndex(0);
    setMode("playing");
    after(START_DELAY, () => {
      setPlaying(true);
      scheduleNext(0, next.turns.length);
    });
  }

  async function research(name: string) {
    if (!name.trim()) return;

    if (name.toLowerCase().startsWith("northwind")) {
      startSession({ company: "Northwind Data", topic: FALLBACK_TOPIC, summary: null, turns: FALLBACK_TRANSCRIPT, isLive: false });
      return;
    }

    setCompany(name);
    setMode("loading");

    try {
      const res = await fetch("/api/boardroom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company: name }),
      });
      const data: BoardroomResponse = await res.json();

      if (data.type === "researched") {
        startSession({
          company: name,
          topic: data.topic,
          summary: data.summary,
          turns: data.turns,
          isLive: true,
          real: data.real,
          newsSentiment: data.newsSentiment,
        });
        setActiveCompany({
          name,
          summary: data.summary,
          real: data.real,
          digitalTwin: data.digitalTwin,
          accountProjection: data.accountProjection,
        });
      } else {
        setErrorMessage(data.message);
        setMode("error");
      }
    } catch {
      setErrorMessage("Couldn't reach the research API — try again in a moment.");
      setMode("error");
    }
  }

  function play() {
    if (done || !session) return;
    setPlaying(true);
    scheduleNext(turnIndex, session.turns.length);
  }

  function pause() {
    setPlaying(false);
    clearAll();
  }

  function restart() {
    if (!session) return;
    clearAll();
    setPlaying(false);
    setTurnIndex(0);
    after(START_DELAY, () => {
      setPlaying(true);
      scheduleNext(0, session.turns.length);
    });
  }

  function newCompany() {
    clearAll();
    setPlaying(false);
    setSession(null);
    setTurnIndex(0);
    setCompany("");
    setMode("idle");
    setQa([]);
    setQuestion("");
  }

  async function askBoard() {
    const q = question.trim();
    if (!q || !session || asking) return;
    setAsking(true);
    setQuestion("");
    try {
      const res = await fetch("/api/boardroom/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company: session.company, topic: session.topic, question: q }),
      });
      const data = await res.json();
      setQa((prev) => [
        ...prev,
        {
          question: q,
          speaker: (data.ok ? data.speaker : "ceo") as SeatId,
          text: data.ok ? data.text : data.message,
        },
      ]);
    } catch {
      setQa((prev) => [...prev, { question: q, speaker: "ceo", text: "Couldn't reach the board — try again." }]);
    } finally {
      setAsking(false);
    }
  }

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // Only auto-scroll if the user is already near the bottom — otherwise a
    // new turn arriving every few seconds yanks them back down mid-scroll,
    // making it feel impossible to scroll up and read earlier turns.
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 150;
    if (isNearBottom) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [turnIndex]);

  if (mode === "idle" || mode === "loading" || mode === "error") {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <BrainCircuit className="mx-auto h-8 w-8 text-violet" strokeWidth={1.5} />
        <h2 className="mt-4 text-xl font-semibold tracking-tight">Research a company, live</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
          Type any company or website. The agent company researches it, then convenes the
          board to debate whether and how to pursue it — a real model call, not a script.
        </p>
        <p className="mx-auto mt-1 max-w-lg text-xs text-muted-foreground/70">
          Your Dashboard, Intelligence, Knowledge Graph, and Simulation Lab all track one
          account — Northwind Data. Research any other company here as a separate, live lookup.
        </p>

        <div className="mx-auto mt-6 flex max-w-xl items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && research(company)}
              placeholder="e.g. stripe.com"
              className="pl-9"
              disabled={mode === "loading"}
            />
          </div>
          <Button
            onClick={() => research(company)}
            disabled={mode === "loading"}
            className="gap-1.5 bg-gradient-to-r from-violet to-cyan text-background hover:opacity-90"
          >
            {mode === "loading" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="h-3.5 w-3.5" />}
            Convene
          </Button>
        </div>

        {mode === "error" && (
          <div className="mx-auto mt-4 flex max-w-xl items-start gap-2 rounded-lg border border-amber/30 bg-amber/10 p-3 text-left text-sm text-amber">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="mx-auto mt-5 flex max-w-xl flex-wrap justify-center gap-2">
          {EXAMPLES.map((e) => (
            <button
              key={e}
              onClick={() => research(e)}
              disabled={mode === "loading"}
              className="rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-violet/30 hover:text-foreground"
            >
              {e}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-3">
        <div className="flex items-center gap-2">
          <div>
            <p className="kicker">Board session · {session!.isLive ? "live" : "offline example"}</p>
            <p className="text-sm font-medium">{session!.topic}</p>
          </div>
          {session!.isLive && (
            <Badge className="gap-1 border-cyan/30 bg-cyan/15 text-[10px] font-normal text-cyan" variant="outline">
              <BrainCircuit className="h-3 w-3" /> Live model
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            Turn {Math.min(turnIndex, turns.length)} / {turns.length}
          </span>
          {!playing ? (
            <Button size="sm" variant="outline" onClick={play} disabled={done} className="gap-1.5">
              <Play className="h-3.5 w-3.5" /> Resume
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={pause} className="gap-1.5">
              <Pause className="h-3.5 w-3.5" /> Pause
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={restart} className="gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" /> Restart
          </Button>
          <Button size="sm" variant="ghost" onClick={newCompany} className="text-muted-foreground">
            New company
          </Button>
        </div>
      </div>

      {session!.summary && (
        <div className="glass grid grid-cols-2 items-center gap-4 rounded-xl p-4 text-xs sm:grid-cols-4">
          <div>
            <p className="text-muted-foreground">Industry</p>
            <p className="mt-0.5 font-medium">{session!.summary.industry}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Size</p>
            <p className="mt-0.5 font-medium">{session!.summary.employeeEstimate}</p>
          </div>
          <div className="flex items-center gap-3">
            <RadialGauge value={session!.summary.icpScore} size={52} color="#7c6cff" />
            <div>
              <p className="text-muted-foreground">Opportunity score</p>
              <p className="text-[10px] text-muted-foreground/70">ICP fit</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RadialGauge value={session!.summary.confidence} size={52} color="#22d3ee" />
            <div>
              <p className="text-muted-foreground">AI confidence</p>
              <p className="text-[10px] text-muted-foreground/70">in this assessment</p>
            </div>
          </div>
          <div className="col-span-2 sm:col-span-4">
            <p className="text-muted-foreground">Likely stack</p>
            <p className="mt-0.5 truncate font-medium">{session!.summary.techStack.join(", ")}</p>
          </div>
        </div>
      )}

      {session!.real &&
        (session!.real.extract || session!.real.logoUrl || session!.real.employees || session!.real.secRevenue || session!.real.news.length > 0) && (
          <div className="glass space-y-3 rounded-xl p-4">
            <div className="flex items-start gap-4">
              {session!.real.logoUrl && (
                <img
                  src={session!.real.logoUrl}
                  alt=""
                  className="hidden h-10 w-10 shrink-0 rounded-lg bg-white/5 object-contain p-1.5 sm:block"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#66e6a0]">
                  <BookOpenCheck className="h-3.5 w-3.5" /> Verified real data — not AI-generated
                  {session!.real.isPublicCompany && (
                    <Badge variant="outline" className="border-[#66e6a0]/30 text-[10px] font-normal text-[#66e6a0]">
                      {session!.real.ticker} · public company
                    </Badge>
                  )}
                </div>
                {session!.real.extract && (
                  <p className="mt-1.5 text-sm text-muted-foreground">{session!.real.extract}</p>
                )}
                {(session!.real.founded || session!.real.secRevenue || session!.real.marketCap || session!.real.sector) && (
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {session!.real.founded && <span>Founded {session!.real.founded}</span>}
                    {session!.real.secRevenue && <span>Revenue: {session!.real.secRevenue}</span>}
                    {session!.real.marketCap && <span>Market cap: {session!.real.marketCap}</span>}
                    {session!.real.sector && <span>Sector: {session!.real.sector}</span>}
                  </div>
                )}
                {session!.real.wikiUrl && (
                  <a
                    href={session!.real.wikiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-xs text-cyan hover:underline"
                  >
                    Read on Wikipedia <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            {session!.real.news.length > 0 && (
              <div className="border-t border-white/10 pt-3">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Newspaper className="h-3.5 w-3.5" /> Recent real news
                </p>
                <div className="space-y-1.5">
                  {session!.real.news.slice(0, 3).map((n, i) => {
                    const sentiment = session!.newsSentiment?.find((s) => s.headline === n.title)?.sentiment;
                    return (
                      <a
                        key={i}
                        href={n.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 truncate text-xs text-foreground/80 hover:text-cyan hover:underline"
                      >
                        {sentiment && (
                          <span
                            className={cn(
                              "h-1.5 w-1.5 shrink-0 rounded-full",
                              sentiment === "positive" && "bg-[#66e6a0]",
                              sentiment === "negative" && "bg-rose",
                              sentiment === "neutral" && "bg-white/30"
                            )}
                            title={`Sentiment: ${sentiment}`}
                          />
                        )}
                        <span className="truncate">{n.title}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}

            {session!.real.alphaVantage && (
              <p className="border-t border-white/10 pt-2 text-[10px] text-muted-foreground/60">
                Alpha Vantage: {session!.real.alphaVantage.requestsUsedToday}/{session!.real.alphaVantage.requestsLimit} requests used today
              </p>
            )}
          </div>
        )}

      {/* The stage: an oval boardroom table with six seats around it. */}
      <div className="glass-strong relative h-[420px] overflow-hidden rounded-3xl">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
        <div
          className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-white/10 bg-white/[0.03]"
          style={{ width: "44%", height: "58%", boxShadow: "inset 0 0 60px rgba(124,108,255,0.12)" }}
        >
          <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
            <Gavel className="h-5 w-5 text-muted-foreground/60" />
            <p className="max-w-[80%] truncate text-[10px] uppercase tracking-widest text-muted-foreground/60">
              {session!.company}
            </p>
          </div>
        </div>

        {SEATS.map((seat) => {
          const isActive = seat.id === activeSpeaker;
          const isThinking = seat.id === thinkingSpeaker;
          const hasSpoken = spokenSeats.has(seat.id);
          const Icon = seat.icon;
          return (
            <div
              key={seat.id}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5"
              style={{ left: `${seat.x}%`, top: `${seat.y}%` }}
            >
              <motion.div
                animate={isActive || isThinking ? { scale: 1.08 } : { scale: 1 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  "glass flex h-16 w-16 items-center justify-center rounded-full transition-shadow sm:h-20 sm:w-20",
                  isThinking && "animate-pulse"
                )}
                style={{
                  boxShadow:
                    isActive || isThinking
                      ? `0 0 0 3px ${seat.color}, 0 0 32px -4px ${seat.color}`
                      : `0 0 0 1.5px ${seat.color}55`,
                }}
              >
                <Icon className="h-[42%] w-[42%]" style={{ color: seat.color }} strokeWidth={1.6} />
              </motion.div>
              <div className="flex items-center gap-1.5 rounded-full bg-background/70 px-2 py-0.5 backdrop-blur">
                <span className="text-[10px] font-medium sm:text-xs">{seat.name}</span>
                {isActive && <SpeakingBars color={seat.color} />}
              </div>
              <span
                className="hidden text-[9px] uppercase tracking-wider sm:block"
                style={{ color: isThinking ? seat.color : undefined }}
              >
                <span className={cn(!isThinking && "text-muted-foreground/70")}>
                  {isThinking ? "Thinking…" : hasSpoken ? "Completed" : seat.role}
                </span>
              </span>
            </div>
          );
        })}
      </div>

      {/* Transcript */}
      <div ref={scrollRef} data-lenis-prevent className="glass max-h-[420px] space-y-4 overflow-y-auto rounded-2xl p-6">
        {turns.slice(0, turnIndex).map((turn, i) => {
          const seat = seatById(turn.speaker);
          const Icon = seat.icon;
          const isDecision = turn.type === "decides";
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "rounded-xl border p-4",
                isDecision
                  ? "border-[#f4c76a]/40 bg-[#f4c76a]/[0.06]"
                  : "border-white/[0.06] bg-white/[0.02]"
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full"
                  style={{ background: `${seat.color}22` }}
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: seat.color }} />
                </span>
                <span className="text-sm font-medium">{seat.name}</span>
                <Badge
                  variant="outline"
                  className="border-white/10 text-[10px] font-normal text-muted-foreground"
                >
                  {TYPE_LABEL[turn.type]}
                </Badge>
                {isDecision && (
                  <span className="ml-auto flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#f4c76a]">
                    <Gavel className="h-3 w-3" /> Final decision
                  </span>
                )}
              </div>
              <p className={cn("mt-2 text-sm leading-relaxed", isDecision ? "text-foreground" : "text-foreground/90")}>
                {turn.text}
              </p>
            </motion.div>
          );
        })}

        {!done && turnIndex > 0 && (
          <div className="flex items-center gap-2 pl-1 text-xs text-muted-foreground">
            <SpeakingBars color="#9797a6" />
            the board continues…
          </div>
        )}
      </div>

      {/* Live Q&A — lets a judge or guest interrupt with their own question. */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center gap-2 text-sm font-medium">
          <MessageCircle className="h-4 w-4 text-cyan" /> Ask the board a question
        </div>

        {qa.length > 0 && (
          <div className="mt-3 space-y-3 border-t border-white/10 pt-3">
            {qa.map((entry, i) => {
              const seat = seatById(entry.speaker);
              const Icon = seat.icon;
              return (
                <div key={i} className="space-y-1.5">
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/80">You asked:</span> {entry.question}
                  </p>
                  <div className="flex items-start gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                      style={{ background: `${seat.color}22` }}
                    >
                      <Icon className="h-3.5 w-3.5" style={{ color: seat.color }} />
                    </span>
                    <div>
                      <span className="text-xs font-medium">{seat.name}</span>
                      <p className="mt-0.5 text-sm leading-relaxed text-foreground/90">{entry.text}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-3 flex items-center gap-2">
          <Input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && askBoard()}
            placeholder="e.g. What's the biggest risk here?"
            disabled={asking}
            className="flex-1"
          />
          <Button onClick={askBoard} disabled={asking || !question.trim()} size="sm" className="gap-1.5">
            {asking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Ask
          </Button>
        </div>
      </div>
    </div>
  );
}
