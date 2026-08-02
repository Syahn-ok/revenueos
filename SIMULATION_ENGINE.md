# RevenueOS — The Simulation Engine

**Ask a question about a world that hasn't happened yet, and get back a strategy for
it.** This is distinct from the parametric forecaster already in Simulation Lab
("what if we spend $30K instead of $18K") — that tool asks *what if we act
differently*. The Simulation Engine asks *what if the world around the account
changes*, and recalculates the entire strategy in response. Implemented as the
"Scenario Engine" tab in
[app/(app)/simulation-lab](apps/web/app/(app)/simulation-lab/scenario-engine.tsx).

---

## 1. Two different simulators, on purpose

| | Campaign Forecast (existing) | Scenario Engine (this document) |
|---|---|---|
| Question shape | "What if we change our inputs?" | "What if the world changes?" |
| Perturbs | Budget, duration, channel mix, intensity | The account's Digital Twin (competitor landscape, leadership, cost base, ownership) |
| Owning agent | Simulation Agent alone | Whichever agents own the affected Digital Twin dimension (AI_SYSTEM.md §5) |
| Output | A forecast distribution for a plan you designed | A **recalculated strategy** you didn't design — the system tells you what to do differently |

Both matter, but they answer different questions, which is why they're two tabs, not
one form with more fields.

---

## 2. From a sentence to a graph mutation

A natural-language scenario doesn't get answered by a single model call — it gets
**parsed into a structured perturbation**, applied to a *forked* copy of the account's
Knowledge Graph (never the live one), and then the normal agent company runs against
that fork exactly as it would against reality:

```mermaid
flowchart LR
    Q["\"What if Microsoft launches\na cheaper product?\""] --> Parse[Strategy Agent\nparses intent]
    Parse --> Struct["{ entity: Microsoft,\n eventType: price_entry,\n magnitude: -25% }"]
    Struct --> Fork["Fork the account's\nKnowledge Graph subgraph"]
    Fork --> Mutate["Apply the perturbation:\nnew Company(role=competitor) node,\nDeal -[EVALUATING]-> it,\nedge weights adjusted"]
    Mutate --> Rerun["Re-run only the agents whose\nowned dimensions the mutation touches"]
    Rerun --> Diff["Diff forked-graph state\nvs. live Digital Twin state"]
    Diff --> UI["Before / after reveal"]
```

The **fork, not mutate** rule matters: a hypothetical Microsoft entrant must never leak
into the real Digital Twin or the real Knowledge Graph (KNOWLEDGE_GRAPH.md) that other
agents and other reps are relying on right now. The fork is discarded once the reveal
is shown (or optionally saved as a named scenario for later comparison — a natural
follow-on feature, not built here).

**Parsing is intentionally narrow, not open-ended.** The Strategy Agent classifies the
query into one of a small set of perturbation *types* (new competitor, cost-structure
shock, stakeholder change, org-structure change) rather than trying to freeform-simulate
arbitrary text — this is the same discipline as Planner Agent's constraint-based
reasoning (AI_SYSTEM.md §5): predictable perturbation types are what make "which agents
get re-run" a deterministic, auditable decision instead of a black box.

---

## 3. What each example scenario actually perturbs

| Scenario | Perturbation type | Graph mutation | Agents re-run |
|---|---|---|---|
| *"What if Microsoft launches a cheaper product?"* | New competitor entrant | New `Company(role: competitor)` node; `Deal -[EVALUATING]->` it; existing competitor edges re-weighted down | Competitor, Financial, Strategy, Critic |
| *"What if AWS increases prices?"* | Cost-structure shock | `Technology(AWS)` cost property shifted; new `PainPoint` node `EVIDENCED_BY` the cost change; `Product -[BUILT_WITH]-> AWS` edges flag exposure | Financial, Research, Strategy |
| *"What if the CTO changes?"* | Stakeholder disruption | `Employee(Sam Ortiz)` node's `WORKS_AT` edge marked departed; `Deal -[INVOLVES]->` weight redistributed to remaining committee members | Relationship, Critic, Strategy |
| *"What if the company acquires another startup?"* | Org-structure change | New `Company` node `-[ACQUIRED_BY]->` the target account (extends KNOWLEDGE_GRAPH.md's ontology); implies future new `Employee` nodes not yet resolvable — modeled as reduced confidence, not fabricated people | Financial, Relationship, Buying Intent, Strategy |

Only the agents whose owned Digital Twin dimension (DIGITAL_TWIN.md §3) the mutation
actually touches get re-invoked — a leadership-change scenario never bothers the
Technology or Products dimensions, because nothing about those nodes changed. This is
the same single-writer discipline as the Digital Twin, applied to a hypothetical.

---

## 4. The cinematic sequence, and why it's not just a spinner

The UI runs three phases (`components/.../scenario-engine.tsx`), each earning its place:

1. **Parsing** — the query resolves into an explicit `{ entity, eventType, magnitude }`
   card. This isn't decoration: it's the user's chance to see *what the system heard*
   before it recalculates anything on that basis — the same transparency principle as
   Fact Checker's grounding requirement (KNOWLEDGE_GRAPH.md §4), applied to intent
   parsing instead of factual claims.
2. **Consulting** — each affected agent checks off in sequence, named explicitly
   ("Competitor Agent — recalculated"). This is a direct visualization of AI_SYSTEM.md's
   agent-company model: a scenario isn't "the AI thinking," it's specific, named
   specialists doing specific work, the same way the Agent Workspace page visualizes
   real workflow runs.
3. **Reveal** — before/after metric cards (color-coded by whether the change is
   favorable, per-metric, since "up" isn't universally good — risk going up is bad,
   win-probability going up is good) plus a full strategy-narrative diff, not just
   numbers. A rep needs the *sentence* that changed, not only the score.

**Implementation note — the same robustness lesson as the rest of the app:** the phase
sequence is driven by `setTimeout` chains (a `useTimeouts` hook that tracks and clears
every pending timer), not by `requestAnimationFrame` or an `AnimatePresence` exit gate.
Per the pattern established fixing the boot preloader and removing `mode="wait"`
elsewhere in this app, a cinematic sequence that depends on an animation callback firing
is a cinematic sequence that can get stuck — this one can't, because every phase
transition is a plain timer, and `clearAll()` runs on reset and on unmount.

---

## 5. Why this recalculates the *whole* strategy, not a patch

The reveal always includes the full `narrativeBefore`/`narrativeAfter` pair from the
Strategy Agent, not a delta note appended to the old plan — because a real change in the
world (a new competitor, a departed champion) can invalidate the *premise* of a plan, not
just one parameter of it. The CTO-change scenario doesn't shorten the old plan's
timeline by a few days; it replaces "engage both stakeholders in parallel" with "don't
let the deal live or die with one relationship" — a different plan, arrived at by
re-running Strategy Agent's case-based reasoning (AI_SYSTEM.md §5) against the forked
graph, exactly as it would for a real account in that state. The Simulation Engine's
job is to make "the strategy recalculated" *literally true*, not a marketing phrase for
"a few numbers moved."
