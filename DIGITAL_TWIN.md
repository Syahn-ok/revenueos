# RevenueOS — The Company Digital Twin

**A live representation of the target account, not a report that goes stale the day
it's generated.** Every dimension below is a materialized view over the Enterprise
Knowledge Graph ([KNOWLEDGE_GRAPH.md](KNOWLEDGE_GRAPH.md)), owned by a specific agent
from the [Agent Company](AI_SYSTEM.md), and pushed to the UI the moment it changes. This
document specs the twin's 12 dimensions, how it stays synchronized in real time, and how
the agent company keeps improving it rather than just refreshing it. Implemented in
[app/(app)/intelligence](apps/web/app/(app)/intelligence) as the "Digital Twin" tab.

---

## 1. What makes it a *twin*, not a *dossier*

A dossier is a document — generated once, read, and forgotten. A digital twin is a
**standing subscription to reality**: it changes the instant the world does, it always
knows how old each of its facts are, and it always knows *who* (which agent) is
responsible for keeping each fact current. Three properties make that true:

1. **Single-writer ownership per dimension.** Exactly one agent owns writes to each of
   the 12 dimensions (§3) — no dimension is updated by consensus or by whichever agent
   got there first. This is what makes "continuously updated" a guarantee, not a race
   condition.
2. **Visible freshness, not assumed freshness.** Every module carries a live age
   (`Xs/m/h ago`) and a pulse-dot tier (fresh/warm/stale) computed client-side off a
   real timestamp — so a rep never mistakes a 3-hour-old risk score for a live one. This
   is the literal UI expression of the confidence/staleness signals in
   [AI_SYSTEM.md](AI_SYSTEM.md) §3.
3. **Every fact traces to a graph edge.** Per KNOWLEDGE_GRAPH.md §1, nothing in the twin
   is asserted free-floating — the Risk module's "Champion is new to role" line is only
   there because it's backed by an `Employee` node's `tenureMonths` property and a
   `REPORTS_TO`/`WORKS_AT` edge the Fact Checker agent could re-verify on demand.

---

## 2. The 12 dimensions

| Dimension | Visual | Backing graph query (KNOWLEDGE_GRAPH.md) |
|---|---|---|
| **Buying Intent** | Radial ICP gauge + 8-point trend sparkline + stage badge | `Signal -[DERIVED_FROM]->` aggregate, 2-hop from `Company` |
| **Risk** | Radial risk gauge + top risk factors | Composite: stale-champion check on `Employee.tenureMonths`, `Deal -[EVALUATING]->` competitor presence, blocker persona weight |
| **Hiring** | Headline + trend sparkline | `LinkedInActivity(type: hiring_signal)` count over time |
| **News** | Sentiment-dotted headline feed | `Company -[MENTIONED_IN]-> NewsItem`, sorted by recency |
| **Leadership** | Roster with tenure + "new hire" badges | `Employee -[WORKS_AT]-> Company`, diffed against last snapshot for `change` |
| **Competitors** | Per-competitor threat bar | `Company -[COMPETES_WITH]-> Company` + `Deal -[EVALUATING]->`, threat = recency × deal presence |
| **Growth** | Headline + headcount trend sparkline | `Employee -[WORKS_AT]->` count over time, cross-referenced with `FundingRound` timing |
| **Market Trends** | Headline + segment trend sparkline | `Company -[SIMILAR_TO]-> Company` aggregate spend/hiring trend across the neighborhood |
| **Funding** | Round-by-round timeline | `Company -[RAISED]-> FundingRound`, chronological |
| **Products** | Offering list + category | `Company -[OFFERS]-> Product` |
| **Technology** | Stack badge cloud | `Company -[USES]-> Technology` |
| **Pain Points** | Severity-tagged list | `Company -[HAS_PAIN_POINT]-> PainPoint`, only rendered if `EVIDENCED_BY` resolves (Fact-Checker-gated) |

---

## 3. Who updates what — single-writer map

| Dimension | Owning agent | Why that agent |
|---|---|---|
| Buying Intent | Buying Intent Agent | It's the only agent that computes the ICP/stage score — everyone else consumes it |
| Risk | Critic Agent | Risk is fundamentally "what could go wrong with the current plan," which is the Critic's standing job |
| Hiring, News, Funding, Products, Technology | Research Agent | Its dossier-building responsibility already covers exactly these facts |
| Leadership | Relationship Agent | Leadership *is* the buying-committee/org map it already owns |
| Competitors | Competitor Agent | Direct 1:1 with its battlecard responsibility |
| Growth, Market Trends | Financial Agent | Both are trend/estimation questions, its core competency |
| Pain Points | Strategy Agent (drafted), Fact Checker (gates display) | Strategy synthesizes pain points from evidence; nothing renders until grounding is verified |

If two agents' work could plausibly touch the same dimension (e.g., Research Agent
spots a hiring surge *and* Buying Intent Agent wants to fold it into a score), the
resolution is that **Research owns the raw fact, Buying Intent owns the derived
score** — this is the same "raw evidence vs. derived Signal" separation from
KNOWLEDGE_GRAPH.md §1, applied dimension by dimension.

---

## 4. How updates actually reach the screen

```mermaid
sequenceDiagram
    participant Agent as Owning agent (e.g. Research Agent)
    participant KG as Knowledge Graph (Apache AGE / Neo4j)
    participant Outbox as Postgres outbox (ARCHITECTURE.md §5)
    participant Realtime as Supabase Realtime channel `twin:{account_id}`
    participant UI as Digital Twin module (client)

    Agent->>KG: writes/updates nodes+edges for its dimension
    Agent->>Outbox: INFORM event (ACP v2, AI_SYSTEM.md §2)
    Outbox->>Realtime: relayed as a domain event
    Realtime-->>UI: push (no polling)
    UI->>UI: module re-renders, "last updated" resets, pulse dot flashes fresh
```

This is the same outbox → Realtime pipeline already specified for `agent_runs` in
ARCHITECTURE.md §12/§13 — the twin adds one more channel
(`twin:{tenant_id}:{account_id}`) rather than a new mechanism. No dimension is ever
"refreshed" by a page reload or a polling timer; every update is push-driven from the
agent that produced it.

---

## 5. How agents *continuously improve* the twin (not just refresh it)

Refreshing means the same computation runs again on a timer. Improving means the
computation itself gets better over time — this is where Reflection Agent closes the
loop from [AI_SYSTEM.md](AI_SYSTEM.md) §5:

- **Recalibrating the Risk gauge.** Reflection Agent compares Risk-module scores at deal
  close time against actual won/lost outcomes across every account. If "new champion
  tenure < 3 months" turns out to not actually correlate with lost deals once enough
  samples accumulate, it proposes (never silently applies — CEO/human-gated, per
  AI_SYSTEM.md §5) a reweighted Risk formula.
- **Sharpening Buying Intent's signal weights.** The same post-hoc comparison
  (forecasted stage vs. actual close) lets Reflection Agent adjust which signal
  *combinations* the Buying Intent Agent trusts most — a hiring surge + funding event
  might turn out to predict "Evaluating→Decision" transitions far better than either
  alone, and that pattern becomes a standing weight, not a one-off observation.
- **Expanding the Market Trends neighborhood.** As more accounts close (won or lost),
  the `SIMILAR_TO` edge computation (KNOWLEDGE_GRAPH.md §3) gets a larger, more accurate
  peer set to compare against — an account's Market Trends module quietly gets more
  precise every quarter without any code changing, purely because the graph it draws
  from has more resolved outcomes to learn from.
- **Battlecards that self-correct.** When the Negotiation or Execution agent reports
  that a particular competitive objection *didn't* land the way the Competitor Agent's
  battlecard assumed, that's an `INFORM` back to Competitor Agent's Semantic memory
  (AI_SYSTEM.md §4), so the next account facing the same competitor gets an already-
  corrected Competitors module.
- **The Fact Checker's grounding bar rises over time.** Its Episodic memory of past
  false claims by source (AI_SYSTEM.md §5) means a source that's been unreliable before
  needs stronger corroboration before a Pain Point or Risk factor citing it will clear
  the gate — the twin gets *more skeptical*, not just more populated, the longer the
  system runs.

The net effect: the twin you look at on day 200 isn't just "the same dashboard with
newer numbers" — the underlying scoring, weighting, and grounding logic behind every
gauge and sparkline has been tuned by outcomes the system has actually seen, exactly the
Reflection Agent's mandate.
