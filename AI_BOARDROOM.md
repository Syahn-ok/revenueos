# RevenueOS — The AI Boardroom

**Every other page in this app shows the agent company's output. This page shows its
reasoning happening.** The Dashboard shows what agents decided; the Agent Workspace
shows a workflow's stage; the Boardroom is the one place where you watch the debate
itself — Research presenting, Competitor arguing, Critic challenging, Fact Checker
verifying, and the CEO Agent ruling — live, in real time, with nothing hidden.
Implemented in [app/(app)/boardroom](apps/web/app/(app)/boardroom).

---

## 1. This is the ACP v2 debate loop, made literal

[AI_SYSTEM.md](AI_SYSTEM.md) §2 specifies a typed communication protocol — `PROPOSE`,
`CRITIQUE`, `REVISE`, `VOTE`, `COMMIT` — and a bounded debate loop between a proposing
agent and the Governance layer. That protocol is real, but it's invisible in a
production system: it happens inside an orchestration graph, log lines in a trace. The
Boardroom takes that exact protocol and stages it as a literal, watchable conversation,
so the thing judges (and users) actually *see* is the thing the system actually *does* —
not a separate demo invented for effect.

| Boardroom turn type | ACP v2 performative it visualizes |
|---|---|
| **Opens** (CEO) | `REQUEST` — delegating the question to the floor |
| **Presents** (Research) | `INFORM` — grounded facts entering the Blackboard |
| **Argues** (Financial / Competitor) | `PROPOSE` — a position, open to challenge |
| **Challenges** (Critic) | `CRITIQUE` — a specific, named objection |
| **Verifies** (Fact Checker) | `ACCEPT` / `REJECT` per claim — the grounding check from KNOWLEDGE_GRAPH.md §4 |
| **Rebuts / Concedes** | `REVISE` — the position updates in response to critique, in front of you |
| **Decides** (CEO) | `COMMIT` — the one performative that unlocks Execution, per AI_SYSTEM.md's authority model |

---

## 2. Why these six seats, specifically

AI_SYSTEM.md defines thirteen agents; the Boardroom seats six. Not every agent belongs
in a *live decision debate* — Planner and Execution act on a decision, they don't
argue one; Reflection analyzes history, it doesn't participate in real time. The six
seated here are exactly the ones with a stake in the argument itself:

- **Research Agent** — brings the facts everyone else reasons from.
- **Financial Agent** — argues the revenue/budget position.
- **Competitor Agent** — argues the competitive-threat position.
- **Critic Agent** — the standing adversarial check (AI_SYSTEM.md's Governance layer).
- **Fact Checker** — the grounding check, live, on specific claims as they're made.
- **CEO Agent** — chairs, and is the only seat that can issue `COMMIT` (AI_SYSTEM.md §5).

This is itself an instance of AI_SYSTEM.md §7's **dynamic task force** pattern: the
Boardroom isn't a fixed cast, it's whichever agents a specific decision actually needs,
convened for that decision. A pricing-pressure debate seats Financial and Competitor
prominently; a churn-risk debate would seat Relationship instead — the mechanism is the
same, the roster adapts to the question.

---

## 3. Why it's live, not a transcript you scroll

The debate auto-convenes the moment the page loads and reveals one turn at a time on a
fixed cadence, with the currently-speaking seat lighting up and animating (a CSS
equalizer indicator, not a JS-driven one — see §4). This matters for the same reason a
real boardroom matters more than the meeting minutes: **watching a position get
challenged and revised in sequence is what makes the debate credible.** A wall of text
timestamped identically reads as generated; a sequence that visibly reacts — Competitor
argues, Critic specifically challenges the *urgency* assumption, Fact Checker rejects
one specific unsourced claim, Competitor concedes only that claim and holds the rest —
reads as reasoning, because that's what it is.

The storyline continues directly from [SIMULATION_ENGINE.md](SIMULATION_ENGINE.md)'s
two scenarios (Microsoft's price entry, the CTO succession risk) — the Boardroom is
where those two hypotheticals actually get resolved into one committed decision,
closing the loop from "what if" to "here's what we're doing."

---

## 4. Built to never get stuck

Same discipline as every other live-sequence feature in this app
(DIGITAL_TWIN.md's ticking freshness, SIMULATION_ENGINE.md's phase sequence): the turn
reveal is driven by a shared `useTimeouts` hook
([hooks/use-timeouts.ts](apps/web/hooks/use-timeouts.ts)) using plain `setTimeout`
chains, not `requestAnimationFrame` and not an `AnimatePresence` exit gate — both of
which can stall if a frame budget is missed, permanently freezing a "live" feature is
the one failure mode this app treats as a bug every time it's found. Pausing clears every
pending timer outright; restarting clears and re-arms cleanly. The speaking-indicator
bars are pure CSS `@keyframes` (`eq-bounce`), not JS-animated, so they never depend on
script execution timing at all — the one part of the UI guaranteed to animate under any
circumstance, including this project's own broken-compositing preview environment.
