# RevenueOS — Features Nobody Else Will Build

Judged against the standard hackathon AI-app playbook (chatbot, RAG search, "AI insights"
card, sentiment badge) — every idea here borrows a technique from a research area that
has nothing to do with LLM-wrapper engineering, and applies it somewhere it's never been
applied in a sales tool. Ordered for a live demo: visceral/visual wows first, technical-
depth wows for the judges who lean in and ask "wait, how does that actually work" second.

---

## 1. Influence Propagation — the "telephone game" you can watch

**What it does:** Model the buying committee as a weighted social graph (already have
the edges — `INFLUENCES`, `REPORTS_TO` in KNOWLEDGE_GRAPH.md) and run an actual
**DeGroot opinion-dynamics simulation** — the same math used in network-science
research on how beliefs spread and distort through social networks — seeded with "we
convince Priya today." Render it as a literal animated wavefront rippling outward
through the graph over simulated days, with belief *strength* decaying and *distorting*
at each hop (the classic telephone-game effect, computed, not narrated).

**Why judges remember it:** you watch conviction visibly weaken as it crosses two hops
to reach the actual economic buyer, and the tool tells you — before you've sent
anything — "don't rely on Priya to relay this to Sam, it'll arrive as 40% of the
message." That's not a chart. That's a "the tool just told me my plan doesn't work"
moment, and nobody expects opinion-dynamics research inside a CRM.

## 2. Deal Physics — momentum, mass, and force, computed for real

**What it does:** Every deal gets real physical quantities, not metaphors: **momentum**
= rate of positive-signal accumulation (a derivative, not a vibe), **mass** = deal
complexity (committee size × deal value × cycle length), and every agent action is an
applied **force vector**. Actually integrate F = ma over time and render the deal as a
particle in a force field, with a genuine physics simulation determining "this deal has
high mass and your last three touches applied force in inconsistent directions —
that's why it hasn't accelerated."

**Why judges remember it:** it's the one feature that's *fun to watch* — a deal
literally drifting, stalling, or accelerating on screen as a physics object — while
still being real math a judge can interrogate line by line, not a random particle
effect for atmosphere.

## 3. Adversarial Self-Play Pitch Hardening

**What it does:** Before any content ships, an internal **Red Team Buyer Agent** —
prompted with an adversarial persona reconstructed from the actual target's public
writing style — attacks the draft for N rounds. The pitch **mutates and re-competes**
against the critique each round, selection-style, the same self-play loop AlphaGo/
AlphaZero used to improve without new human data, applied to sales copy instead of a
board game.

**Why judges remember it:** ask "how do you know this email is good," and instead of
"an LLM wrote it," the answer is "it's the 4th generation of a pitch that beat three
previous generations against a simulated skeptical CTO" — a defensible, falsifiable
claim, which is exactly the kind of answer a technical judge is fishing for and rarely
gets.

## 4. Counterfactual Decision Ablation — the Boardroom's "flip test"

**What it does:** For any AI Boardroom decision, automatically run a **leave-one-out
ablation** across every piece of evidence that fed it (adapting SHAP/LIME-style feature
attribution — normally used to explain ML model predictions — to an *agent's reasoning
graph* instead): remove each fact one at a time, re-run the decision function, and
report exactly which subset of facts the decision is causally sensitive to.

**Why judges remember it:** instead of a canned "confidence: 84%," you get "this
decision flips if either the funding-round evidence or the champion's tenure is wrong —
every other fact is decorative." That's a real causal explanation of an AI decision,
which almost nobody outside XAI research bothers to compute, because most teams stop at
"the LLM said it's confident."

## 5. Temporal Knowledge Graph — time travel, with branches

**What it does:** The Knowledge Graph isn't a snapshot, it's **version-controlled**,
git-style: every edge and node change is a commit. A scrub bar lets you rewind the
entire graph to any prior day ("what did we actually know on day 14"), and — the part
nobody does — **branch** from any past point to run a counterfactual: "what if we'd
committed the pricing-led strategy on day 14 instead of day 40," replaying the agent
company against the graph *as it existed then*, not as it exists now.

**Why judges remember it:** it turns "hindsight" into something you can literally
execute, not just discuss — a git-log for organizational memory, applied to a domain
(sales intelligence) where "what did we know when" is normally lost forever the moment
someone updates a CRM field.

## 6. Portfolio-Level Emergent Segment Discovery

**What it does:** A dedicated agent whose only job is **unsupervised** pattern mining
across every account simultaneously — clustering and anomaly detection over the full
portfolio's embedding space — explicitly *not* reasoning account-by-account like every
other agent in the company. It surfaces segments nobody defined: "these 40 accounts
share a hidden commonality none of your existing tags capture — a security incident in
the last 90 days — and they convert 3x better on a compliance-led narrative."

**Why judges remember it:** every other feature in this app (and in every competing
demo) reasons about the account you already selected. This is the one that finds the
account, and the *segment*, you didn't know to look for — the difference between a tool
that answers questions and one that asks better ones than you did.

## 7. Recursive Theory of Mind for the Buying Committee

**What it does:** The Relationship Agent maintains not first-order facts ("Sam is the
economic buyer") but **second-order beliefs** — "what we believe Sam believes Priya's
motives are" — the recursive belief-modeling technique from multi-agent theory-of-mind
research (the same idea behind Meta's Diplomacy-playing Cicero). It flags internal
misalignment — Sam privately doubting Priya's judgment — as a bigger deal-risk signal
than any external competitor.

**Why judges remember it:** it answers a question every experienced salesperson
instinctively worries about but no CRM has ever modeled explicitly: not "what does the
buyer think," but "what does the buyer think *the other buyer* thinks" — the actual
politics, computed instead of gut-felt.

## 8. Provenance-Chained Fact Invalidation

**What it does:** Every fact carries a dependency chain back to its raw source (an
email, a transcript, an API payload) — and borrowing the **dependency-invalidation**
model build systems use (Bazel/Make: change a source file, everything downstream that
depended on it is automatically marked stale) — if a source is ever retracted, every
claim, strategy, and decision built on top of it is automatically flagged for re-review
across the entire graph, not just the record that changed.

**Why judges remember it:** most "fact-checked AI" demos check a claim once and stop.
This is the one where you retract a single email in the demo and *watch three
downstream strategies light up red* — a cascading, causally-correct invalidation, live,
which is the single clearest way to prove a grounding system is real and not just a
one-off citation footnote.

---

**The common thread**, if a judge asks: none of these are "we called an LLM and it did
X." Each one takes a named technique from a field that already rigorously solved a hard
problem — network science, game-theoretic self-play, explainable AI, version control,
unsupervised learning, multi-agent theory of mind, build-system dependency graphs — and
asks "what does this look like applied to a sales org instead of its original domain."
That reframing is the actual invention; the LLM calls inside each one are just plumbing.
