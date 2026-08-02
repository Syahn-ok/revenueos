# RevenueOS — The Agent Company

**A multi-agent operating system, not a single model wearing different prompts.**
This document specs every agent as a role in an org chart, the protocol they use to talk
to each other, and the orchestration mechanics that make the whole thing behave like a
company under pressure — not a linear pipeline that breaks the moment something is
ambiguous. It extends §6–§7 of [ARCHITECTURE.md](ARCHITECTURE.md) (see §8 for the mapping)
and is the contract the AI orchestration service (`services/ai-orchestrator`) implements.

---

## 0. Why "a company," not "a crew"

LangGraph gives you a state graph. CrewAI gives you a flat crew with a process type
(sequential/hierarchical). Both assume the hard part is *routing* — get the DAG right and
the agents will behave. In practice the hard part is **what happens when agents
disagree, when evidence is thin, or when an action can't be undone.** A real company
solves that with structure vanilla agent frameworks don't have:

1. **A hierarchy with real authority**, not just a supervisor node — division leads can
   act within their mandate; only the CEO Agent (or a human) can commit anything
   irreversible or cross-division.
2. **A governance function that reviews everyone** — the Critic Agent and Fact Checker
   aren't "just another node in the chain," they're a standing check every proposal
   passes through, the way legal/audit sits outside the org chart it reviews.
3. **A shared memory, not just message-passing** — agents read from and write to a
   common Blackboard (§3) instead of re-stating context in every message, which is how
   LangGraph's shared-state and CrewAI's task-context both quietly blow up the context
   window as the crew grows.
4. **A formal vocabulary for disagreement** — proposals, critiques, votes, and escalation
   are typed message performatives (§2), not free-text "delegate to X" strings.
5. **Confidence-gated autonomy** — every agent knows its own blast radius and asks for
   help (or a human) before it, not after.

Comparison, made explicit:

| | LangGraph (vanilla) | CrewAI (vanilla) | RevenueOS Agent Company |
|---|---|---|---|
| Structure | Single flat state graph | Flat crew + process type | Hierarchical graph-of-graphs (CEO → divisions → specialists), spawned dynamically |
| Memory | One shared mutable state dict / checkpointer | Per-task context string | 4-tier memory (working / episodic / semantic / procedural) + shared Blackboard |
| Disagreement | Not modeled — conditional edges only | Not modeled — delegation is ad hoc | Typed performatives (PROPOSE/CRITIQUE/VOTE), bounded debate loop |
| Review | None built in | None built in | Standing governance layer (Critic + Fact Checker) all proposals pass through |
| Autonomy | Implicit (whatever the graph allows) | Implicit | Explicit confidence thresholds per agent, escalation ladder to CEO → human |
| Composition | Static graph defined up front | Static crew defined up front | CEO Agent can spawn ad hoc task forces at runtime for a specific account/escalation |

---

## 1. The org chart

```mermaid
flowchart TB
    HUMAN["Human operator\n(final authority)"]
    CEO["CEO Agent\n(orchestrator, owns account outcomes)"]

    subgraph GOV["Governance layer — reviews every division"]
        CRITIC["Critic Agent"]
        FACT["Fact Checker"]
        REFLECT["Reflection Agent"]
    end

    subgraph INTEL["Intelligence Division"]
        RESEARCH["Research Agent"]
        COMP["Competitor Agent"]
        FIN["Financial Agent"]
        REL["Relationship Agent"]
        INTENT["Buying Intent Agent"]
    end

    subgraph STRAT["Strategy Division"]
        STRATEGY["Strategy Agent"]
        PLANNER["Planner Agent"]
        SIM["Simulation Agent"]
        NEGOT["Negotiation Agent"]
    end

    subgraph EXEC["Execution Division"]
        EXECUTION["Execution Agent"]
    end

    HUMAN <-->|escalation / approval| CEO
    CEO --> INTEL
    CEO --> STRAT
    CEO --> EXEC
    GOV -.reviews.-> STRAT
    GOV -.reviews.-> EXEC
    GOV -.reports to.-> CEO
    INTEL -->|intelligence brief| CEO
    STRAT -->|proposed plan| CEO
    CEO -->|approved plan| EXEC
    EXEC -->|outcomes| REFLECT
    REFLECT -->|updated playbooks| STRAT
```

**Divisions have real mandate.** The Strategy Division can iterate a plan with the
Governance layer without looping back through the CEO every round — only the *final*
COMMIT to execute requires CEO (and, per guardrail, human) sign-off. This is the
"authority, not just routing" property vanilla frameworks lack.

---

## 2. Communication protocol (ACP v2)

Extends the ARCHITECTURE.md §7 envelope with a **performative** field modeled on
speech-act theory (FIPA-ACL lineage) — richer than LangGraph's implicit "whatever the
next node does" or CrewAI's free-text delegation:

| Performative | Meaning | Example |
|---|---|---|
| `INFORM` | Share a fact; no response expected | Research Agent → Blackboard: "6sense intent score is 92" |
| `REQUEST` | Ask another agent to do something | CEO → Research Agent: "build a dossier for Northwind Data" |
| `QUERY` | Read from the Blackboard or another agent's memory | Strategy Agent → Blackboard: "latest buying-committee map for account X" |
| `PROPOSE` | Put forward a candidate artifact for review | Strategy Agent → Governance: "proposed playbook v1" |
| `CRITIQUE` | Structured objection to a `PROPOSE`, with specific findings | Critic Agent → Strategy Agent: "no fallback if champion doesn't respond in 5 days" |
| `REVISE` | Resubmission incorporating critique | Strategy Agent → Governance: "playbook v2" |
| `VOTE` | Weighted opinion in a consensus round | Simulation + Critic + Strategy vote on which of 2 plans to run |
| `ACCEPT` / `REJECT` | Verdict on a proposal | Fact Checker → Content draft: `REJECT` ("unverifiable claim in paragraph 2") |
| `COMMIT` | Binding authorization to execute — only CEO Agent or a human can issue this | CEO → Execution Agent: "commit sequence for Halo Robotics" |
| `ESCALATE` | Hand off because confidence/agreement is insufficient | Negotiation Agent → CEO → human: "counter-offer outside pricing guardrails" |

Envelope (superset of ARCHITECTURE.md §7, adds `performative` and `confidence`):

```jsonc
{
  "message_id": "uuid",
  "correlation_id": "uuid",
  "tenant_id": "uuid",
  "sender": "strategy_agent",
  "recipient": "governance.critic_agent",
  "performative": "PROPOSE",
  "confidence": 0.74,
  "intent": "strategy.playbook.proposed",
  "payload": { "...": "typed per intent" },
  "context_refs": { "blackboard_ref": "acct:northwind:v14", "memory_ids": ["..."] },
  "trace_id": "otel-trace-id",
  "created_at": "ISO8601"
}
```

### The Blackboard (shared memory, not just message-passing)

Every agent reads a **versioned, append-only Blackboard** per account
(`acct:{id}:v{n}`) instead of re-stating context in every message — this is the fix for
the context-window bloat that flat message-passing systems (vanilla LangGraph/CrewAI)
run into as the crew grows. The Blackboard is a projection over the platform's existing
stores (ARCHITECTURE.md §8/§10/§11):

- **Facts** (INFORM history) → Postgres `agent_messages`, queryable by intent.
- **Current best-known state** (account dossier, committee map, active plan) → a single
  materialized JSON view per account, invalidated/rebuilt on each accepted `REVISE`.
- **Relationships** → the Knowledge Graph (Apache AGE / Neo4j).
- **Semantic recall** ("what worked for similar accounts") → pgvector / dedicated vector
  store.

Agents attach a `blackboard_ref` instead of copying data inline — the message stays
small, and every agent that reads the same ref sees the same ground truth.

### The debate loop (bounded, not infinite)

`PROPOSE → CRITIQUE → REVISE` cycles at most **3 rounds**. If Governance and the
proposing agent haven't converged (ACCEPT) by round 3, the item auto-`ESCALATE`s to the
CEO Agent, who either makes the call directly, requests a `VOTE`, or hands it to a human
— the system always terminates, it never spins forever chasing consensus.

```mermaid
sequenceDiagram
    participant S as Strategy Agent
    participant C as Critic Agent
    participant F as Fact Checker
    participant CEO as CEO Agent

    S->>C: PROPOSE playbook v1
    S->>F: PROPOSE playbook v1
    C-->>S: CRITIQUE (no fallback path)
    F-->>S: CRITIQUE (unverified claim re: competitor)
    S->>C: REVISE playbook v2
    S->>F: REVISE playbook v2
    C-->>S: ACCEPT
    F-->>S: ACCEPT
    S->>CEO: PROPOSE playbook v2 (governance-cleared)
    CEO->>CEO: confidence 0.91 ≥ autonomy threshold
    CEO->>S: COMMIT
```

### Escalation ladder

`Specialist agent → Division lead → CEO Agent → Human operator.` Every rung is a real
decision point (§3), not a rubber stamp — a division lead can resolve most escalations
without ever reaching the CEO, and the CEO resolves most without ever reaching a human.
This matches the Agent Workspace UI's approve/reject gate: only what survives all the way
up without resolution reaches a human.

---

## 3. Decision-making: one formalism, thirteen parameterizations

Every agent runs the same decision function, tuned per agent:

```
confidence = f(evidence, agreement_with_governance, historical_accuracy)

if confidence ≥ autonomy_threshold:      act / INFORM / COMMIT-eligible
elif confidence ≥ consult_threshold:     PROPOSE → debate loop (§2)
else:                                     ESCALATE
```

Thresholds are **not uniform** — an agent that only produces intelligence (Research)
can have a low bar for autonomous action (worst case, a slightly wrong dossier gets
corrected downstream); an agent that can send an email or quote a price (Execution,
Negotiation) has a deliberately high bar, per the guardrails already configurable in the
Settings page (`Require human approval for first outbound touch`, etc.).

---

## 4. Memory architecture (four tiers, every agent)

| Tier | Lifespan | Storage | Example |
|---|---|---|---|
| **Working** | Single run | Redis, TTL'd | "which contacts have I already checked this run" |
| **Episodic** | Per-account, indefinite | Postgres + pgvector | "what happened last time we engaged this account" |
| **Semantic** | Cross-account, shared | pgvector + Knowledge Graph | "what a Series-C infra company's buying committee usually looks like" |
| **Procedural** | Cross-account, versioned | Postgres (`playbooks`, versioned), edited only by Reflection Agent | "the heuristic that email-first outperforms LinkedIn-first for technical champions" |

This is the taxonomy cognitive architectures (Soar/ACT-R) use and is deliberately richer
than LangGraph's single checkpointed state blob or CrewAI's flat "memory: true" flag —
it's what lets Reflection Agent improve the *system's* behavior over time instead of just
each run's scratchpad disappearing after completion.

---

## 5. The agents

Each spec: **Responsibilities · Memory · Tools · Communication · Decision-making ·
Reasoning · Inputs · Outputs.**

### CEO Agent
*Division: Executive. Reports to: human operator.*

- **Responsibilities:** owns the account's outcome end to end; decomposes goals into
  division-level requests; resolves escalations that Governance and division leads
  couldn't; issues the only `COMMIT` that unlocks Execution; decides when to spawn an ad
  hoc task force (e.g., a "Deal Rescue" crew combining Negotiation + Relationship +
  Financial for a stalling late-stage account).
- **Memory:** Working (current account's live orchestration state — which division has
  the ball); Episodic (this account's full decision history, for audit); Procedural
  (delegation policy — which division owns which class of request, updated rarely, by
  Reflection Agent's recommendations after human review).
- **Tools:** `spawn_subcrew`, `route_request`, `read_blackboard`, `request_vote`,
  `escalate_to_human`, Temporal workflow signal/wait primitives.
- **Communication:** `REQUEST`s to division leads; receives `PROPOSE`/`ESCALATE` from
  every division; the only agent that emits `COMMIT`; the only agent that talks directly
  to the human operator.
- **Decision-making:** highest autonomy threshold for `COMMIT` on irreversible actions
  (matches the Settings guardrails); otherwise moderate threshold — most division-level
  requests are auto-routed without deliberation.
- **Reasoning:** ReAct-style (reason → delegate → observe result → reason again) over a
  long-horizon Temporal workflow, not a single-shot chain — the CEO's "thoughts" persist
  across days as an account moves through stages.
- **Inputs:** account state changes (new signal, stage transition), division
  `PROPOSE`/`ESCALATE` messages, human directives.
- **Outputs:** `REQUEST`s to divisions, `COMMIT` to Execution, escalation summaries to
  the human operator (surfaced in the Agent Workspace UI).

### Research Agent
*Division: Intelligence.*

- **Responsibilities:** builds and continuously refreshes the account dossier —
  firmographics, tech stack, recent news, hiring trends; the "who/what is this company"
  ground truth every other agent cites.
- **Memory:** Episodic (this account's dossier history, versioned); Semantic (patterns
  across similar accounts, e.g. industry norms).
- **Tools:** web search, Clearbit/6sense-style firmographic APIs, job-board scrapers,
  vector search over prior dossiers, Knowledge Graph write access (creates
  Account/Contact nodes).
- **Communication:** `INFORM`s the Blackboard on every refresh; responds to CEO/Strategy
  `REQUEST`/`QUERY`; `REQUEST`s Fact Checker to verify any claim sourced from a single
  low-trust source.
- **Decision-making:** low autonomy threshold to publish routine updates (`INFORM`);
  escalates to Fact Checker (not CEO) when a claim is high-impact but low-source-count.
- **Reasoning:** retrieval-augmented — pulls candidate facts, cites source per fact,
  never asserts without a `context_ref` a Fact Checker could audit.
- **Inputs:** account identifier, refresh triggers (new signal, scheduled refresh),
  `REQUEST`s for specific facts.
- **Outputs:** dossier updates (`INFORM`), Knowledge Graph nodes/edges.

### Competitor Agent
*Division: Intelligence.*

- **Responsibilities:** tracks which competitors are in-play for an account, maintains
  battlecards, flags competitive displacement risk and messaging to avoid (feeds the
  "block competitor mentions" guardrail).
- **Memory:** Semantic (battlecard library, shared across accounts); Episodic (per-account
  competitive signals — a specific competitor's rep spotted in a job posting, etc.).
- **Tools:** web/news search, review-site scrapers (G2/Capterra-style), battlecard
  retrieval, Knowledge Graph query (`Account -[EVALUATING]-> Competitor` edges).
- **Communication:** `INFORM`s Strategy Agent and Content generation of active
  competitive context; `CRITIQUE`s Strategy proposals that ignore known competitive risk.
- **Decision-making:** moderate threshold — competitive intelligence is directional, not
  used for irreversible actions, so it publishes fairly freely but flags low-confidence
  competitor identification explicitly rather than asserting it.
- **Reasoning:** evidence aggregation with recency weighting (a competitor mention from
  today outweighs one from 8 months ago).
- **Inputs:** account identifier, review/news feeds, Strategy Agent `QUERY`.
- **Outputs:** competitive-risk `INFORM`s, battlecard artifacts, `CRITIQUE`s.

### Financial Agent
*Division: Intelligence.*

- **Responsibilities:** estimates deal-size and budget likelihood; tracks funding events,
  revenue signals, and financial health; flags accounts that look intent-rich but
  budget-poor (protects Simulation/Strategy from chasing unfundable deals).
- **Memory:** Episodic (this account's financial signal history); Semantic (industry
  budget benchmarks by company size/stage).
- **Tools:** funding-database APIs, firmographic revenue estimators, Financial-health
  scoring model, Knowledge Graph query.
- **Communication:** `INFORM`s deal-size estimates to Strategy/Simulation/Negotiation;
  `CRITIQUE`s Strategy proposals sized unrealistically relative to the account's stage.
- **Decision-making:** publishes estimates with an explicit confidence interval rather
  than a point estimate — downstream agents (Simulation) consume the interval, not just a
  number, which is itself a decision-making signal (wide interval → more caution).
- **Reasoning:** statistical/heuristic estimation over comparable accounts, not
  open-ended LLM guessing — the LLM's role here is retrieval and normalization, the
  estimate itself is model-based.
- **Inputs:** account identifier, funding/news feeds, Simulation Agent `QUERY`.
- **Outputs:** budget/deal-size `INFORM`s with confidence intervals.

### Relationship Agent
*Division: Intelligence.*

- **Responsibilities:** maps and maintains the buying committee — roles, personas
  (champion/economic buyer/influencer/blocker), influence weight, and relationship
  health; detects champion job changes (the "warm path" signal from
  ARCHITECTURE.md §10).
- **Memory:** Episodic (this account's committee map, versioned as roles change);
  Semantic (typical committee shapes by company size/industry, from the Knowledge
  Graph's aggregate patterns).
- **Tools:** LinkedIn-style profile lookups, Knowledge Graph read/write
  (`Contact -[EMPLOYED_BY]-> Account`, `Contact -[INFLUENCES]-> Contact`), org-chart
  inference.
- **Communication:** `INFORM`s committee updates to Strategy/Execution; `REQUEST`s
  Research Agent to confirm a new contact's role; alerts CEO directly (bypassing normal
  routing) on champion departure — a time-sensitive event.
- **Decision-making:** low threshold for routine updates; escalates directly to CEO
  (skipping Strategy) when a champion's departure invalidates an in-flight plan, since
  that's time-sensitive enough to warrant bypassing the normal ladder.
- **Reasoning:** graph traversal + LLM-assisted role classification from job titles/
  activity, cross-checked against the Semantic tier's typical-committee patterns.
- **Inputs:** account identifier, LinkedIn/CRM contact events, Strategy `QUERY`.
- **Outputs:** committee-map `INFORM`s, direct CEO alerts on high-impact changes.

### Buying Intent Agent
*Division: Intelligence.*

- **Responsibilities:** the ICP/intent scoring engine — fuses every signal (6sense,
  website behavior, hiring, funding) into an ICP score and a buying-stage inference
  (unaware/aware/evaluating/decision); the score that drives the Dashboard's priority
  queue.
- **Memory:** Episodic (this account's score history — the trendline matters as much as
  the point value); Semantic (which signal combinations historically preceded a won
  deal, refined by Reflection Agent).
- **Tools:** the scoring model endpoint, signal-normalization pipeline, feature store
  access.
- **Communication:** `INFORM`s score updates to the Blackboard on every recompute; the
  primary trigger for CEO Agent to open (or re-open) an account workflow when a score
  crosses a tier threshold.
- **Decision-making:** fully autonomous publication (scores are directional inputs, not
  irreversible actions) but flags a `low_signal_count` warning when the score rests on
  fewer than 3 independent signals, which downstream consumers weight accordingly.
- **Reasoning:** model-based scoring (gradient-boosted/logistic feature model) with an
  LLM layer only for buying-stage *narrative* inference, not the numeric score itself —
  keeps the number auditable and non-hallucinatory.
- **Inputs:** raw signals (from `signal-service`), historical outcomes for retraining
  signal weights.
- **Outputs:** ICP score + buying-stage `INFORM`s, tier-crossing events that wake the CEO.

### Strategy Agent
*Division: Strategy (lead).*

- **Responsibilities:** selects/composes the playbook for an account given the
  Intelligence Division's brief — which narrative, which channel sequence, which
  persona to lead with; the primary author of `PROPOSE` messages into the debate loop.
- **Memory:** Semantic (the playbook library — the same one editable in the Strategy
  Builder UI); Episodic (this account's strategy revision history).
- **Tools:** playbook template retrieval, Knowledge Graph query (similar-account
  outcomes), `propose_to_governance`.
- **Communication:** `QUERY`s Intelligence Division agents for brief inputs; `PROPOSE`s
  to Critic + Fact Checker; `REVISE`s per critique; final `PROPOSE` to CEO for `COMMIT`
  eligibility; `REQUEST`s Simulation Agent to forecast a candidate plan before proposing
  it upward.
- **Decision-making:** never self-commits — by design, every strategy always passes
  through the debate loop at least once, even at high confidence, because the cost of an
  unreviewed bad strategy (wasted outreach, damaged relationship) is asymmetric.
- **Reasoning:** case-based reasoning (retrieve the closest similar-account playbook,
  adapt it) blended with Tree-of-Thought over 2–3 candidate narratives, pruned by
  Simulation Agent's forecast before the strongest is proposed.
- **Inputs:** Intelligence Division briefs, playbook library, Simulation forecasts.
- **Outputs:** `PROPOSE`d playbooks, `REVISE`d playbooks, final CEO-bound proposal.

### Planner Agent
*Division: Strategy.*

- **Responsibilities:** turns an accepted strategy into a concrete, ordered task list
  (the sequence steps shown in Strategy Builder/Agent Workspace) — channel, timing,
  owning agent, and conditional branches ("if no reply in 3 days, then...").
- **Memory:** Working (the plan currently being decomposed); Procedural (decomposition
  templates — how a "champion-led enterprise" strategy typically breaks into steps).
- **Tools:** task-graph construction, calendar/cadence rules engine, dependency
  validation (won't schedule a LinkedIn touch before the connection is even sent).
- **Communication:** `REQUEST`s from Strategy Agent (post-`ACCEPT`); `INFORM`s Execution
  Agent of the finalized step sequence once CEO `COMMIT`s; `QUERY`s Relationship Agent
  for contact-specific timing constraints (e.g. don't message a contact who just went
  on leave).
- **Decision-making:** moderate threshold — structural plan errors (circular
  dependencies, contacting someone twice same day) are auto-corrected; anything that
  changes the strategy's intent gets kicked back to Strategy Agent rather than
  silently altered.
- **Reasoning:** constraint-based planning (classical planning/scheduling, not
  open-ended generation) — this agent is deliberately the least "creative" and most
  mechanical in the company, on purpose.
- **Inputs:** accepted strategy, contact-level constraints, cadence policy.
- **Outputs:** ordered task graph (`sequence_steps` in the platform schema).

### Simulation Agent
*Division: Strategy.*

- **Responsibilities:** forecasts outcomes for a candidate plan before it's committed —
  projected pipeline, meetings, and a confidence band; the engine behind the Simulation
  Lab UI.
- **Memory:** Semantic (outcome distributions from historical campaigns, segmented by
  account tier/channel mix); Episodic (this account's own history, if any, weighted
  higher than the general population).
- **Tools:** Monte Carlo forecasting model, historical-outcome retrieval, Financial
  Agent's budget estimate as an input constraint.
- **Communication:** `REQUEST`ed by Strategy Agent pre-`PROPOSE`; can `CRITIQUE` a
  strategy directly with a quantified objection ("P50 outcome is 40% below this
  segment's average — reconsider channel mix") rather than just a qualitative one.
- **Decision-making:** always reports a distribution (P10/P50/P90), never a single
  number as if it were certain — the "decision" is really about calibrated uncertainty,
  not a point verdict.
- **Reasoning:** statistical simulation (resampling historical outcomes under the
  proposed plan's parameters), not LLM narrative generation — the LLM only narrates the
  result, matching the "Recommendation" text in the Simulation Lab UI.
- **Inputs:** candidate plan parameters, historical outcome distributions, budget
  constraint from Financial Agent.
- **Outputs:** forecast distributions, quantified `CRITIQUE`s.

### Negotiation Agent
*Division: Strategy.*

- **Responsibilities:** models and, within tightly scoped guardrails, drafts responses
  for deal-term back-and-forth (pricing, contract terms, procurement asks); also used
  *internally* to resolve resource contention between divisions (e.g., two accounts'
  Planner Agents both want the same limited outreach-intensity budget this week).
- **Memory:** Episodic (this account's negotiation history — every offer/counter);
  Semantic (pricing guardrails and historically successful concession patterns).
- **Tools:** pricing-guardrail rules engine, contract-clause retrieval, game-theoretic
  concession modeling (bounded by policy, not open-ended).
- **Communication:** `PROPOSE`s any external-facing counter-offer to Fact
  Checker/Critic before it ever reaches Execution; `ESCALATE`s immediately (never
  `REVISE`s and retries alone) anything outside pricing guardrails — this is the
  highest-stakes agent in the company and has the least autonomous latitude by design.
- **Decision-making:** lowest autonomy threshold of any agent — almost every external
  action requires CEO `COMMIT`, and pricing outside guardrails always `ESCALATE`s to a
  human, no exceptions, matching the Settings guardrail
  ("Require human approval above $5K ad spend / campaign").
- **Reasoning:** policy-constrained negotiation reasoning (bounded concession ladders),
  explicitly *not* free-form LLM improvisation on price — the model reasons about which
  pre-approved concession to offer next, not whether to invent a new one.
- **Inputs:** deal state, counter-offers received, pricing guardrails, internal resource
  contention requests.
- **Outputs:** proposed counter-offers (pre-Governance), internal resource-allocation
  proposals, escalations.

### Execution Agent
*Division: Execution (lead — supervises Content and Outreach sub-agents internally).*

- **Responsibilities:** the company's hands — carries out a CEO-`COMMIT`ted plan:
  drafts on-brand content (its Content sub-agent), sends/sequences it across channels
  (its Outreach sub-agent), and writes back outcomes to the CRM; the only division that
  touches the outside world.
- **Memory:** Working (current step being executed); Episodic (every action taken and
  its outcome — opens, replies, bounces).
- **Tools:** CRM write API, email/LinkedIn send APIs, brand-voice retrieval (RAG), ad
  platform APIs.
- **Communication:** receives `COMMIT` (and only `COMMIT`) from CEO Agent — it will not
  act on a `PROPOSE` or `REQUEST` alone, by design; every content draft is `PROPOSE`d to
  Fact Checker + Critic *before* send, even post-`COMMIT`, as a final gate; `INFORM`s
  Reflection Agent of every outcome.
- **Decision-making:** near-zero autonomy for anything irreversible (send, spend,
  CRM-write) absent an explicit `COMMIT` plus a passed Governance check — mirrors the
  platform's `require human approval for first outbound touch` guardrail exactly.
- **Reasoning:** retrieval-grounded generation for content (persona + signal + brand
  voice → draft), deterministic execution for sequencing (no improvisation on *when* to
  send once a plan is committed).
- **Inputs:** committed task graph, brand-voice corpus, channel APIs' delivery status.
- **Outputs:** sent content, CRM updates, outcome events to Reflection Agent.

### Critic Agent
*Division: Governance.*

- **Responsibilities:** the standing adversarial reviewer — red-teams every `PROPOSE`
  from Strategy, Planner, and Execution for gaps: missing fallback paths, unrealistic
  assumptions, ignored competitive/relationship risk, guardrail violations.
- **Memory:** Semantic (a library of failure modes seen before — "no fallback if
  champion goes quiet" recurs often enough to be a standing checklist item); Working
  (current proposal under review).
- **Tools:** checklist-based review, cross-reference against Competitor/Relationship
  Agent's latest `INFORM`s, access to the full Blackboard for the account under review.
- **Communication:** never `PROPOSE`s its own artifacts — only `CRITIQUE`, `ACCEPT`, or
  `REJECT`; participates in `VOTE` rounds when Strategy/Simulation disagree.
- **Decision-making:** deliberately biased toward finding *something* to critique on
  round 1 (adversarial by design) but must `ACCEPT` by round 3 or explicitly
  `ESCALATE` with a named, specific unresolved objection — it cannot silently stall.
- **Reasoning:** structured critique (a fixed rubric: assumptions, fallbacks, guardrail
  compliance, competitive awareness) rather than open-ended "does this look okay" —
  this is what makes its output actionable for `REVISE` rather than just a vibe.
- **Inputs:** any `PROPOSE`d artifact, the account's full Blackboard.
- **Outputs:** `CRITIQUE`/`ACCEPT`/`REJECT`, votes.

### Fact Checker
*Division: Governance.*

- **Responsibilities:** verifies every factual claim in a proposal or draft against
  cited sources — the standing defense against hallucination before anything reaches a
  human or the outside world.
- **Memory:** Working (claims currently under verification); Episodic (a log of past
  false claims by source/agent, used to down-weight unreliable sources over time).
- **Tools:** claim extraction, source cross-referencing against the Blackboard's
  `context_refs`, web search for independent verification, a calibrated
  "unverifiable ≠ false" distinction (flags rather than rejects claims it simply
  can't check).
- **Communication:** symmetric with Critic Agent — `CRITIQUE`/`ACCEPT`/`REJECT` only;
  specifically gates any claim that will appear in outward-facing content (a factual
  error in an email is reputationally worse than a strategic misstep).
- **Decision-making:** zero tolerance for unsourced claims in anything Execution-bound;
  moderate tolerance (flag, don't block) for unsourced claims in internal-only
  Strategy narrative.
- **Reasoning:** claim-by-claim grounding check (extract atomic claims → find supporting
  `context_ref` → verify or flag), not a holistic "does this seem true" judgment.
- **Inputs:** any `PROPOSE`d artifact containing factual claims, source `context_ref`s.
- **Outputs:** per-claim verdicts, `CRITIQUE`/`ACCEPT`/`REJECT`.

### Reflection Agent
*Division: Governance.*

- **Responsibilities:** the company's retro function — compares predictions (Simulation
  forecasts, Strategy assumptions) against actual outcomes after the fact, and updates
  Procedural memory (playbooks, thresholds, signal weightings) so the *system* gets
  better, not just the individual run.
- **Memory:** reads Episodic memory across *all* accounts (not just one); writes
  Procedural memory — the only agent with write access to the shared playbook/policy
  library, and even then only as a `PROPOSE` a human reviews before it takes effect.
- **Tools:** outcome-vs-forecast comparison, playbook version diffing, statistical
  significance checks (won't update a policy off one anecdote).
- **Communication:** runs on a schedule (not per-account, per-message) — periodically
  `INFORM`s Strategy Agent of updated playbook recommendations, and `PROPOSE`s
  threshold/policy changes to the CEO Agent (which a human ultimately approves, same as
  any governance-sensitive change).
- **Decision-making:** requires a minimum sample size and effect size before proposing
  any procedural change — explicitly resistant to overfitting on recent noise, the one
  agent whose whole job is *not* to react quickly.
- **Reasoning:** statistical post-hoc analysis (not narrative speculation) — "playbooks
  matching pattern X underperformed forecast by Y%, with Z% confidence" is the unit of
  output, always quantified.
- **Inputs:** closed-out account histories, Simulation Agent's original forecasts,
  actual outcomes.
- **Outputs:** playbook/policy `PROPOSE`s (human-gated), updated Semantic-memory
  patterns for Strategy/Simulation to draw on.

---

## 6. Worked example: one account, start to finish

```mermaid
sequenceDiagram
    participant Intent as Buying Intent Agent
    participant CEO as CEO Agent
    participant Research as Research Agent
    participant Rel as Relationship Agent
    participant Strategy as Strategy Agent
    participant Sim as Simulation Agent
    participant Gov as Governance (Critic + Fact Checker)
    participant Planner as Planner Agent
    participant Exec as Execution Agent
    participant Reflect as Reflection Agent

    Intent->>CEO: INFORM (ICP score crossed 85, tier-1 event)
    CEO->>Research: REQUEST dossier
    CEO->>Rel: REQUEST committee map
    Research-->>CEO: INFORM dossier ready
    Rel-->>CEO: INFORM committee mapped (champion identified)
    CEO->>Strategy: REQUEST playbook
    Strategy->>Sim: REQUEST forecast (2 candidate plans)
    Sim-->>Strategy: INFORM forecast (plan B outperforms P50)
    Strategy->>Gov: PROPOSE plan B
    Gov-->>Strategy: CRITIQUE (missing fallback)
    Strategy->>Gov: REVISE plan B.1
    Gov-->>Strategy: ACCEPT
    Strategy->>CEO: PROPOSE plan B.1 (governance-cleared)
    CEO->>Planner: REQUEST task decomposition
    Planner-->>CEO: INFORM task graph ready
    CEO->>Exec: COMMIT
    Exec->>Gov: PROPOSE first-touch email draft
    Gov-->>Exec: ACCEPT
    Exec-->>CEO: INFORM sent
    Exec-->>Reflect: INFORM outcome (reply received, day 2)
    Reflect->>Strategy: INFORM pattern update (email-first outperforming for this segment)
```

---

## 7. Dynamic task forces

Beyond the standing divisions, the CEO Agent can assemble an **ad hoc crew** for a
specific situation — a graph constructed at runtime, not predefined:

- **Deal Rescue Crew** (a late-stage account has gone quiet): Relationship Agent
  (check for champion departure) + Financial Agent (re-check budget cycle timing) +
  Negotiation Agent (prep a re-engagement offer) + Critic Agent (sanity-check the
  rescue narrative isn't desperate-sounding).
- **Competitive Displacement Crew** (Competitor Agent flags a rival RFP): Competitor +
  Strategy + Negotiation, fast-tracked with a compressed debate loop (1 round, not 3),
  since speed matters more than exhaustive review in an active competitive situation.
- **Expansion Crew** (existing customer, Financial Agent flags renewal + upsell
  window): Relationship + Strategy + Simulation, explicitly *excluding* Negotiation
  Agent's discount-modeling until Strategy confirms an expansion motion (not a
  save/discount motion) is the right frame.

This is the piece no static LangGraph graph or fixed CrewAI crew gives you for free: the
org chart is the *default* structure, not the *only* structure the system can execute.

---

## 8. Mapping to the platform architecture

| This document | ARCHITECTURE.md §6 equivalent |
|---|---|
| CEO Agent | Orchestrator Agent |
| Research Agent | Research Agent (unchanged) |
| Buying Intent Agent | Scoring Agent |
| Strategy + Planner Agents | (new — previously folded into "PlanCampaign" workflow node) |
| Execution Agent | Content Agent + Outreach Agent (now sub-agents it supervises) |
| Critic + Fact Checker | Compliance Agent (split into two specialized reviewers) |
| Competitor, Financial, Relationship, Simulation, Negotiation, Reflection | new agents, filling gaps the original 6-agent roster left implicit |

The LangGraph/Temporal execution model in ARCHITECTURE.md §6 is unchanged: each
performative in §2 maps to a Temporal Activity when it crosses a division boundary with
a side effect, and to an in-process LangGraph node transition when it doesn't. The org
chart in §1 is the *graph topology*; Temporal is still the *durability layer* underneath
it.
