# RevenueOS

**Autonomous Account-Based Marketing, run by a company of AI agents instead of one
model wearing different prompts.** RevenueOS researches your best-fit accounts, maps
buying committees, debates strategy live, forecasts outcomes, drafts outreach, and
recalculates the whole plan the moment reality changes — with a human always in the
loop on anything irreversible.

**One button to see all of it:** open the app and click **Start Autonomous Campaign**
on the landing page (or **Demo Mode** in the top bar from anywhere inside the app) for
a scripted, cinematic walkthrough of every capability below.

---

## Run it

```bash
cd apps/web
npm install
npm run dev
```

Open `http://localhost:3000`.

Optional — enable live model reasoning (the AI Boardroom's company research and the
Scenario Engine's free-form what-ifs both use this; without it, both fall back to
clearly-labeled offline examples instead of failing). Uses Gemini specifically because
its free tier requires no credit card — get a key in about 30 seconds at
[aistudio.google.com/apikey](https://aistudio.google.com/apikey):

```bash
# apps/web/.env.local
GEMINI_API_KEY=...
# GEMINI_MODEL=gemini-flash-latest   # optional override
```

Optional — enable real sign-in (email/password, at `/login`):

```bash
# apps/web/.env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

Get both free at [supabase.com](https://supabase.com) → New project → Settings → API
(copy the "Project URL" and the "anon public" key — not the `service_role` key, that one
must never be exposed to the browser). Without these, `/login` renders a clear
"not connected yet" state instead of failing, and the rest of the app is unaffected —
sign-in is additive, nothing is gated behind it.

Without a key, the Scenario Engine still works fully for its four built-in
what-if prompts (zero network dependency) and gracefully degrades any custom
question to the closest matching preset — it never silently fabricates an
answer to a question it can't actually reason about.

---

## What's here

| Surface | Route | What it does |
|---|---|---|
| Landing | `/` | Scroll-storytelling marketing site — 3D knowledge-graph hero, animated globe, neural-network visualization |
| Agent Workspace | `/agents` | Live autonomous workflow runs, with a human-approval gate on anything irreversible |
| AI Boardroom | `/boardroom` | Type in any company — the agents research it live and debate the strategy, backed by a real model call |
| Knowledge Graph | `/knowledge-graph` | Companies, people, deals, funding, news, comms, tech stack — one connected graph, every node clickable |
| Company Intelligence | `/intelligence` | A live Digital Twin of the account across 12 auto-updating dimensions |
| Simulation Lab | `/simulation-lab` | Forecast a campaign before launch, or ask what-if and watch the strategy recalculate — live, via a real model call for anything outside the four presets |
| Analytics | `/analytics` | Revenue impact and channel attribution |
| Settings | `/settings` | Org, integrations, autonomous guardrails |

Command Center (`/command-center`) and Strategy Builder (`/strategy-builder`) still exist
but were pulled from the main nav — see HACKATHON_REVIEW.md for why (they overlapped
heavily with Dashboard and added surface area without adding clarity).

## The design behind it

This project treats "the design" as seriously as the code — each doc below was written
*before* the corresponding feature and the feature was built to match it:

- **[ARCHITECTURE.md](ARCHITECTURE.md)** — the intended production system (tech stack,
  data model, deployment, security). Read this as the target architecture, not a
  description of what's deployed today — see [HACKATHON_REVIEW.md](HACKATHON_REVIEW.md)
  §3 for exactly where the gap is and why it's called out rather than hidden.
- **[AI_SYSTEM.md](AI_SYSTEM.md)** — all thirteen agents (Research, Financial,
  Competitor, Critic, Fact Checker, CEO, and more): responsibilities, memory, tools,
  communication protocol, and decision-making, organized as a company org chart rather
  than a flat pipeline.
- **[KNOWLEDGE_GRAPH.md](KNOWLEDGE_GRAPH.md)** — the twelve-entity-type ontology and how
  each agent actually traverses it while reasoning.
- **[DIGITAL_TWIN.md](DIGITAL_TWIN.md)** — the real-time, agent-owned account model
  behind Company Intelligence.
- **[SIMULATION_ENGINE.md](SIMULATION_ENGINE.md)** — how a natural-language what-if
  becomes a graph perturbation, which agents get re-run, and why.
- **[AI_BOARDROOM.md](AI_BOARDROOM.md)** — how the live debate maps to a formal agent
  communication protocol, not just a script.
- **[ANIMATION_SYSTEM.md](ANIMATION_SYSTEM.md)** — the full motion system (R3F, GSAP,
  Framer Motion, Lenis) and the reliability rules learned the hard way (§6 is worth
  reading even if you skip the rest).
- **[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)** — tokens, glass/motion primitives, and the
  same robustness lesson from a UI angle.
- **[FEATURE_IDEAS.md](FEATURE_IDEAS.md)** — eight research-grounded feature concepts
  (network-science influence propagation, adversarial self-play pitch hardening,
  counterfactual decision ablation, and more) not yet built — the "what's next," argued
  on purpose instead of listed as a vague roadmap.
- **[HACKATHON_REVIEW.md](HACKATHON_REVIEW.md)** — a self-critique written in the voice
  of a skeptical judge: every real weakness found, what got fixed this pass, and what's
  intentionally left as a named, prioritized gap instead of silently ignored.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 ·
shadcn/ui (Radix) · Framer Motion · GSAP/ScrollTrigger · React Three Fiber · Three.js ·
Lenis · Recharts · Anthropic API (optional, for live Scenario Engine reasoning).

## Repo layout

```
apps/web/          the Next.js app — everything runs from here
  app/              routes (App Router)
  app/api/scenario/ the one real model-backed endpoint in the project
  components/       design system, 3D scenes, demo mode, command palette
  hooks/            shared reliability primitives (use-timeouts, use-mouse-parallax, use-reduced-motion)
*.md (repo root)    the design documents indexed above
```
