# RevenueOS — Enterprise Knowledge Graph

**Not a vector database with extra steps.** A vector store answers "what text is similar
to this text." It cannot answer "which champion who loved us at a prior company now
works at an account showing intent surge, and what pain point did they raise in last
week's call." That's a multi-hop relationship question — it requires a graph. RevenueOS
stores facts as **nodes and typed edges**, uses vector embeddings only for the one thing
they're actually good at (semantic recall over unstructured text), and never treats
similarity search as a substitute for ground-truth relationships. Implements
ARCHITECTURE.md §10 (Apache AGE → Neo4j) and is the substrate every agent in
[AI_SYSTEM.md](AI_SYSTEM.md) reasons over.

---

## 1. Design rule: everything connects to everything

The twelve entity types requested aren't twelve silos with foreign keys — they're twelve
node types in **one connected graph**, where the interesting facts live *on the edges*.
A `PainPoint` isn't a free-standing record; it's only real because it's `EVIDENCED_BY` a
specific `Email` or `Meeting`. A `Signal` isn't computed by a black-box score; it's
`DERIVED_FROM` an explicit set of `NewsItem`/`LinkedInActivity`/`FundingRound` nodes an
agent (or a human) can click through to. **If a fact can't point to the edges that
justify it, it doesn't belong in the graph** — this is also the Fact Checker agent's
literal grounding test (§4).

```mermaid
flowchart LR
    Company((Company)) -->|WORKS_AT / reverse| Employee((Employee))
    Company -->|OFFERS| ProductA[Product\n· their offering]
    Company -->|USES| Technology((Technology))
    Company -->|RAISED| Funding((FundingRound))
    Company -->|MENTIONED_IN| News((NewsItem))
    Company -->|COMPETES_WITH| Company
    Company -->|HAS_PAIN_POINT| Pain((PainPoint))
    Company -->|HAS_OPPORTUNITY| Deal((Deal / CRM))
    Employee -->|SENT / RECEIVED| Email((Email))
    Employee -->|ATTENDED| Meeting((Meeting))
    Employee -->|HAS_ACTIVITY| LinkedIn((LinkedIn Activity))
    Employee -->|REPORTS_TO| Employee
    Deal -->|OWNED_BY| Employee
    Deal -->|EVALUATING| Company
    Deal -->|INVOLVES| Employee
    Email -->|MENTIONS| Pain
    Email -->|REGARDING| Deal
    Meeting -->|DISCUSSED| Pain
    Pain -->|ADDRESSED_BY| ProductB[Product\n· our offering]
    ProductB -->|BUILT_WITH| Technology
    Signal((Signal — derived)) -->|DERIVED_FROM| News
    Signal -->|DERIVED_FROM| LinkedIn
    Signal -->|DERIVED_FROM| Funding
```

---

## 2. Node ontology

| Node type | What it represents | Key properties | Source system |
|---|---|---|---|
| **Company** | Any organization — a target account, a competitor, or a partner (`role` distinguishes them) | `name`, `domain`, `industry`, `role: target\|competitor\|partner`, `employeeCount`, `icpScore` | CRM + enrichment |
| **Employee** | Any person — a prospect's staff *or* our own rep (`side` distinguishes them) | `name`, `title`, `persona: champion\|economic_buyer\|influencer\|blocker\|internal`, `side: customer\|internal` | LinkedIn + CRM + email |
| **Product** | An offering — theirs (`owner: account`) or ours (`owner: vendor`) | `name`, `owner`, `category` | Product catalog / account research |
| **FundingRound** | A funding event | `round`, `amount`, `date`, `investors` | Funding databases |
| **NewsItem** | A news mention | `headline`, `source`, `date`, `sentiment` | News/web monitoring |
| **Email** | A message or thread | `subject`, `date`, `direction`, `threadId` | Email integration |
| **Meeting** | A calendar event | `title`, `date`, `attendeeIds`, `outcome` | Calendar integration |
| **Deal** (CRM) | An opportunity/CRM record | `name`, `stage`, `amount`, `closeDate` | CRM sync |
| **LinkedInActivity** | A profile change, post, or job move | `type: job_change\|post\|hiring_signal`, `date`, `text` | LinkedIn |
| **Technology** | A tool in a company's stack | `name`, `category` | Tech-stack detection |
| **PainPoint** | A specific problem surfaced in evidence | `description`, `severity`, `firstSeen` | Inferred from Email/Meeting/News |
| **Signal** *(derived)* | A computed intent/priority signal — always traceable to source nodes, never asserted on its own | `type`, `strength`, `computedAt` | Computed from the graph itself |

`Competitor` is deliberately **not** a 13th node type — it's a `Company` with
`role: competitor`, connected to a target account via `COMPETES_WITH` or to a `Deal` via
`EVALUATING`. Modeling it as "just a company" is what lets the Research Agent's dossier
logic and the Competitor Agent's battlecard logic share the same underlying node instead
of maintaining two parallel company records.

---

## 3. Edge ontology

| Edge | From → To | Meaning |
|---|---|---|
| `WORKS_AT` | Employee → Company | Current employment |
| `PREVIOUSLY_WORKED_AT` | Employee → Company | Employment history — powers "warm path" discovery |
| `REPORTS_TO` | Employee → Employee | Org-chart hierarchy |
| `OFFERS` | Company → Product | A company's own product |
| `USES` | Company → Technology | Tech stack |
| `BUILT_WITH` | Product → Technology | What a product runs on |
| `RAISED` | Company → FundingRound | Funding history |
| `MENTIONED_IN` | Company → NewsItem | Press/news coverage |
| `COMPETES_WITH` | Company → Company | Competitive relationship |
| `HAS_PAIN_POINT` | Company → PainPoint | A known problem |
| `EVIDENCED_BY` | PainPoint → Email \| Meeting \| NewsItem \| LinkedInActivity | Grounding — why we believe this pain point is real |
| `ADDRESSED_BY` | PainPoint → Product (`owner: vendor`) | Which of our offerings solves it |
| `HAS_OPPORTUNITY` | Company → Deal | The CRM record |
| `OWNED_BY` | Deal → Employee (`side: internal`) | Deal owner |
| `INVOLVES` | Deal → Employee (`side: customer`) | Buying-committee members on this deal |
| `EVALUATING` | Deal → Company (`role: competitor`) | Active competitive threat on this deal |
| `SENT` / `RECEIVED` | Employee ↔ Email | Communication |
| `REGARDING` | Email \| Meeting → Deal | What a communication is about |
| `MENTIONS` | Email \| Meeting → PainPoint \| Product \| Company | What was discussed |
| `ATTENDED` | Employee → Meeting | Participation |
| `HAS_ACTIVITY` | Employee → LinkedInActivity | Social signal source |
| `DERIVED_FROM` | Signal → any evidence node | Computed-signal grounding |
| `SIMILAR_TO` | Company → Company | Computed via embedding + graph-neighborhood similarity (not text alone — two accounts are "similar" if their tech stack, funding stage, *and* pain points overlap) |

---

## 4. How each agent reasons over the graph

Every agent from [AI_SYSTEM.md](AI_SYSTEM.md) §5 hits this graph differently — the graph
doesn't have one API, it has a traversal pattern per reasoning need:

- **Research Agent** — breadth-first, 1–2 hops from `Company`: pulls `USES`, `RAISED`,
  `MENTIONED_IN`, `OFFERS`, and every `Employee` via `WORKS_AT`, to assemble the dossier.
  It writes new nodes/edges back (this is the primary *writer* to the graph).
- **Competitor Agent** — traverses `Deal -[EVALUATING]-> Company` and
  `Company -[COMPETES_WITH]-> Company`, then cross-references `PainPoint -[ADDRESSED_BY]->
  Product` on both sides to build a battlecard: "they care about X, we address it via Y,
  the competitor doesn't have Z."
- **Financial Agent** — follows `RAISED` chains plus `Company -[SIMILAR_TO]->
  Company -[HAS_OPPORTUNITY]-> Deal` to pull comparable deal sizes for a same-stage,
  same-industry peer set — a graph query, not a lookup table.
- **Relationship Agent** — walks `REPORTS_TO` for org structure and, critically,
  `PREVIOUSLY_WORKED_AT` reversed: *"find every `Employee` who previously worked at an
  account we've closed, who now `WORKS_AT` a company with `icpScore` > 70"* — the exact
  warm-path query a vector index cannot express, because it's about a relationship
  chain, not text similarity.
- **Buying Intent Agent** — aggregates every `Signal -[DERIVED_FROM]->` edge within 2
  hops of a `Company`, weighted by recency and source diversity (a signal derived from 3
  independent node types outweighs one derived from a single `NewsItem`).
- **Strategy Agent** — `Company -[SIMILAR_TO]-> Company -[HAS_OPPORTUNITY]-> Deal` where
  `stage = won`, to retrieve which playbook worked for the nearest neighbors in the
  graph, then checks `PainPoint -[ADDRESSED_BY]-> Product` for this specific account to
  pick the narrative.
- **Planner Agent** — reads `Employee -[ATTENDED]-> Meeting` and `Employee -[SENT/
  RECEIVED]-> Email` timestamps to avoid double-booking a contact's attention the same
  week — a scheduling constraint read directly off the graph's activity edges.
- **Simulation Agent** — samples the outcome distribution across the `SIMILAR_TO`
  neighborhood's `Deal` nodes (won/lost/amount), rather than a fixed historical table —
  the comparison set is *computed per account*, from the graph, every time.
- **Negotiation Agent** — checks `Deal -[EVALUATING]-> Company(competitor)` and that
  competitor's `PainPoint -[ADDRESSED_BY]->` gaps to calibrate which concession actually
  matters to this buyer, instead of a generic discount ladder.
- **Execution Agent** — reads `Employee` contact details and recent `Email`/`Meeting`
  edges before sending, so it never contacts someone the graph shows was just messaged
  yesterday by a different channel.
- **Critic Agent** — literally checks for *missing* edges: a `PainPoint` with no
  `EVIDENCED_BY` edge, or a `Deal -[EVALUATING]->` a competitor with no corresponding
  `PainPoint -[ADDRESSED_BY]->` counter, is exactly the kind of gap it's built to catch.
- **Fact Checker** — for every claim in a draft, requires a walkable path from the claim
  to a source node (`Email`, `Meeting`, `NewsItem`, `LinkedInActivity`). No path, no
  `ACCEPT` — grounding is a graph-reachability check, not a vibe check.
- **Reflection Agent** — runs aggregate queries *across every account's graph*: "for
  `Deal` nodes closed in the last quarter, what `Signal` types were present 30 days
  before `stage = won` vs. `stage = lost`" — a population-level graph query that updates
  Procedural memory (playbooks) for every agent above.

---

## 5. Storage & query layer

Per ARCHITECTURE.md §10/§11: **Apache AGE** (openCypher on the same Postgres instance)
for the MVP graph — transactionally consistent with the relational tables, no second
database to keep in sync — with a documented migration path to **Neo4j AuraDB** once
traversal depth/QPS crosses the threshold already specified there. Vector embeddings
(pgvector) are attached to individual nodes (`Email`, `NewsItem`, `Meeting` transcripts)
for semantic recall *within* a node type — never as a replacement for the typed edges
above.

---

## 6. The UI: every node clickable, visually legible at 20+ nodes

Rebuilt in [app/(app)/knowledge-graph](apps/web/app/(app)/knowledge-graph) as a
category-ringed layout rather than an arbitrary force-directed scatter, so the graph is
*readable*, not just pretty:

- **Center ring** — the `Deal` (the thing every other node ultimately serves).
- **Core ring** — the target `Company`, its `Competitor`, and every `Employee`.
- **Offering ring** — `Product` (theirs/ours) and `Technology`.
- **Evidence ring** — `FundingRound`, `NewsItem`, `Email`, `Meeting`, `LinkedInActivity`.
- **Insight ring** — `PainPoint` and `Signal`, the derived layer, drawn with a dashed
  `DERIVED_FROM` edge style back to their evidence so the derivation is visible, not
  hidden.

Every node is a clickable glass chip, color-coded by category against a persistent
legend; clicking one re-centers the inspector panel (type-specific fields + every
connected edge, itself clickable to jump to the neighbor) and highlights its
neighborhood while dimming the rest of the graph — so "click any node" means click
*into* the graph, not just select a label.
