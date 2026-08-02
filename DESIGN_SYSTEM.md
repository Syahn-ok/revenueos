# RevenueOS — Design System

**A single dark, futuristic surface.** No light theme — RevenueOS is built to feel like
premium hardware: glass, depth, restrained motion, and one confident accent gradient.
Implemented in [apps/web](apps/web) with Next.js 16 (App Router), Tailwind CSS v4,
shadcn/ui (Radix), Framer Motion, GSAP/ScrollTrigger, React Three Fiber, Three.js and Lenis.

---

## 1. Principles

1. **Depth over decoration.** Every surface reads as glass floating over an ambient
   aurora field, not flat panels on a flat background. Depth comes from layered blur,
   soft shadow, and subtle parallax — never from heavy borders or drop shadows.
2. **One accent system.** Violet → cyan → rose is the only gradient vocabulary in the
   product. It appears on primary actions, active states, and key numbers — never as
   decoration for its own sake.
3. **Motion has meaning.** Every animation communicates state: arrival (reveal on
   scroll), causality (a workflow step activating), or feedback (a hover tilt). Nothing
   animates just to move.
4. **The chrome gets out of the way.** Sidebar, topbar and cards are quiet (low-contrast
   glass) so account data, agent activity and charts stay the visual focus.
5. **Motion must degrade safely.** Anything gating primary content behind an animation's
   completion (e.g. `AnimatePresence mode="wait"`) is treated as a reliability bug, not
   a style choice — see §7.

---

## 2. Foundations

### Color

Defined once in [app/globals.css](apps/web/app/globals.css) as CSS custom properties on
`:root`/`.dark` (RevenueOS has no light variant — both point at the same dark values),
and re-exposed through Tailwind v4's `@theme inline` block so every token is a first-class
utility (`bg-primary`, `text-violet`, `border-border`, …).

| Token | Value | Use |
|---|---|---|
| `--background` | `#050509` | App canvas |
| `--card` / `--popover` | `#0d0d13` | Solid surfaces (dialogs, dropdowns, popovers) |
| `--foreground` | `#f4f4f7` | Primary text |
| `--muted-foreground` | `#9797a6` | Secondary text |
| `--primary` / `--violet` | `#7c6cff` | Primary actions, active states |
| `--accent` / `--cyan` | `#22d3ee` | Secondary accent, agent-influenced data |
| `--amber` | `#ffb454` | Signals, warnings, in-progress |
| `--rose` | `#ff5d9e` | Tertiary accent, "similar account" relationships |
| `--destructive` | `#ff5d6c` | Destructive actions only |
| `--border` | `white @ 10%` | Hairlines (`color-mix`, never a flat gray) |

Chart colors (`--chart-1..5`) cycle violet → cyan → amber → rose → green, so every data
viz in the product shares one palette without hand-picking colors per chart.

### Typography

- **Geist** (via `next/font/google`, variable `--font-sans`) for everything — UI, body,
  and display. No second display typeface: weight and tracking do the work Apple usually
  gets from San Francisco's optical sizing.
- Headlines: `tracking-tighter`, large sizes (`text-5xl`–`text-7xl` on the hero),
  `text-balance` so multi-line headlines never break awkwardly.
- Eyebrows/kickers: the `.kicker` utility — `text-xs uppercase tracking-[0.28em]
  text-muted-foreground`. Used above every section and page title.
- Numbers are always `tabular-nums` so stat cards and tables never jitter on update.

### Radius & elevation

Base `--radius: 1rem`, scaled up (`--radius-xl/2xl/3xl/4xl`) for larger glass surfaces —
bigger elements get proportionally bigger corner radii, matching the Vision Pro / visionOS
convention that scale and softness increase together.

### Glassmorphism

Three utilities in `globals.css`, used instead of ad hoc `backdrop-blur`:

- `.glass` — default card surface: `blur(24px) saturate(160%)`, faint gradient fill,
  hairline border, inset highlight + outer shadow for lift.
- `.glass-strong` — modals, hero panels, anything that needs to visually "win" the layer
  stack (heavier blur/saturation, brighter border).
- `.glass-hairline` — border only, for compositing glass onto an already-glass parent
  without stacking blur twice.

### Depth layer

`components/fx/ambient-background.tsx` renders one fixed, `-z-10` layer for the entire
app: a faint perspective grid, three slow-drifting aurora blobs (violet/cyan/rose,
`aurora-drift` keyframes), and an SVG-turbulence noise overlay (`.noise`) at 3.5% opacity
so surfaces never look like flat, dead-pixel gradients.

---

## 3. Motion system

| Primitive | File | Purpose |
|---|---|---|
| `Reveal` / `RevealGroup` | `components/motion/reveal.tsx` | Scroll-triggered arrival (blur+translate+fade via `whileInView`) — the default for any section entering the viewport |
| `TiltCard` | `components/motion/tilt-card.tsx` | 3D cursor-tilt + specular highlight glass card, used for the feature grid and any "hero" card |
| `Preloader` | `components/fx/preloader.tsx` | One-time boot sequence (see §7 for why it avoids Framer Motion for its exit) |
| `ScrollStory` | `components/landing/scroll-story.tsx` | GSAP `ScrollTrigger`-pinned section that scrubs through the six-stage agent workflow as the user scrolls |
| `LenisProvider` | `components/providers/lenis-provider.tsx` | Root smooth-scroll; bridges Lenis's raf to `gsap.ticker` so `ScrollTrigger` stays in sync |
| `NetworkOrb` | `components/three/network-orb.tsx` | The recurring "brand object" — a rotating R3F knowledge-graph sphere (Fibonacci-sphere node layout + nearest-neighbor edges + `Sparkles`), used on the landing hero |

**Standard easing:** `[0.16, 1, 0.3, 1]` (a soft "ease-out-expo") for every deliberate
reveal/transition — this is the one curve used everywhere so motion feels like one
system, not several libraries fighting each other.

---

## 4. Layout system

- **Marketing** (`app/page.tsx`): full-bleed sections, `MarketingNav` (floating pill,
  glass, fixed), no sidebar.
- **App shell** (`app/(app)/layout.tsx`): fixed 264px `Sidebar` + `Topbar` per page
  (title/description/actions slot) + content padded `p-6 lg:p-8`. Every internal page
  (Dashboard, Agent Workspace, Knowledge Graph, Company Intelligence, Simulation Lab,
  Strategy Builder, Analytics, Settings) shares this shell so navigation is instant and
  consistent.
- **Grid discipline:** dashboards use a 12-ish column feel via `grid-cols-1
  sm:grid-cols-2 xl:grid-cols-4` stat rows and `lg:grid-cols-5` / `lg:grid-cols-3`
  content splits (list + detail), never ad hoc flexbox for structural layout.

---

## 5. Component inventory

- **shadcn/ui (Radix, "Nova" preset)** — `button`, `card`, `badge`, `input`, `label`,
  `select`, `separator`, `tabs`, `dialog`, `sheet`, `dropdown-menu`, `avatar`, `progress`,
  `switch`, `slider`, `tooltip`, `scroll-area`, `skeleton`, `table`, `checkbox` — installed
  as owned source in `components/ui/`, themed entirely through the CSS tokens above (no
  per-component color overrides).
- **Shared** (`components/shared/`) — `StatCard`: the one card used for every KPI number
  across Dashboard and Analytics, so metrics always look and behave identically.
- **App shell** (`components/app-shell/`) — `Sidebar`, `Topbar`, `nav-items.ts` (single
  source of truth for the 8 internal routes + icon + description).
- **Charts** — Recharts, restyled per-chart to the token palette (no default Recharts
  colors ship anywhere in the product).

---

## 6. The nine surfaces

| Surface | Route | Core interaction |
|---|---|---|
| Landing | `/` | Scroll storytelling hero → GSAP-pinned workflow walkthrough → feature grid → proof stats → CTA |
| Dashboard | `/dashboard` | Pipeline chart, live agent feed, account priority queue |
| Agent Workspace | `/agents` | Click a run to inspect its LangGraph-style stage stepper + message timeline; approve/reject gate |
| Knowledge Graph | `/knowledge-graph` | Click any node (account/contact/signal/content) to re-center the graph and inspect relationships |
| Company Intelligence | `/intelligence` | Tabbed account dossier: Overview, Buying Committee, Signals, Tech Stack |
| Simulation Lab | `/simulation-lab` | Configure a hypothetical campaign, run a forecast, watch a Monte-Carlo-style loading state resolve into a confidence band |
| Strategy Builder | `/strategy-builder` | Visual vertical playbook composer with a block palette and per-step inspector |
| Analytics | `/analytics` | Channel attribution + engagement funnel |
| Settings | `/settings` | Org, integrations, guardrails, team, billing |

---

## 7. A robustness lesson worth keeping

While building this, the boot preloader (`components/fx/preloader.tsx`) was originally
driven by `requestAnimationFrame` and its exit by Framer Motion's `AnimatePresence`. In
one test environment where the tab was never composited/painted, rAF never fired —
freezing the preloader at full opacity, **permanently blocking every click underneath
it.** Two changes made this class of failure structurally impossible rather than just
unlikely:

1. The boot progress and its guaranteed dismissal now run on `setInterval`/`setTimeout`
   with a hard-ceiling safety timeout — never solely on rAF.
2. Its exit uses plain CSS transitions with `pointer-events: none` applied as a static
   class the instant the exit starts, not as an animated property — so a stalled
   animation can never leave a full-screen overlay silently eating clicks.

The same reasoning removed `mode="wait"` from every other `AnimatePresence` in the app
(Simulation Lab results, Agent Workspace detail panel, Scroll Story steps): `mode="wait"`
gates new content behind an old element's exit completing, which is exactly the failure
mode above applied to in-page content instead of a global overlay. Default mode lets new
content mount immediately regardless of whether the outgoing element's animation ever
finishes.
