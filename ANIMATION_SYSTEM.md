# RevenueOS — The Animation System

**Every animation in this app is assigned to the technology best suited to it, not
whichever library was already open.** React Three Fiber and Three.js own anything that's
genuinely 3D (globe, particles, neural network, knowledge graph). GSAP owns
scroll-scrubbed, timeline-driven sequences. Framer Motion owns component-level
transitions, gestures, and reveals. Lenis owns the scroll itself, underneath all of it.
CSS `@keyframes` own anything ambient and continuous. This document catalogs every
primitive, which technology renders it and why, and the reliability rules this app
learned the hard way while building the seven surfaces that came before this pass.

---

## 1. The technology split

| Technology | Owns | Why not something else |
|---|---|---|
| **React Three Fiber / Three.js** | Globe, particle field, neural network, knowledge-graph orb — anything with real depth, geometry, or camera movement | CSS/SVG can fake depth with parallax, but a genuine rotating sphere with lat/long-accurate arcs needs an actual 3D scene graph |
| **GSAP + ScrollTrigger** | The landing page's pinned scroll-storytelling sequence — scroll position scrubbing a multi-step narrative | Framer Motion's `whileInView` triggers once; GSAP's `scrub` ties animation progress continuously to scroll position, which is what a pinned narrative needs |
| **Framer Motion** | Component reveals, hover/tap gestures, layout transitions, cursor-tilt cards, route-change entrances | Declarative, co-located with the component, and (critically) interruptible — a user can navigate away mid-animation without anything hanging |
| **Lenis** | The scroll itself | Everything above assumes smooth, uniform scroll physics under it — GSAP's ScrollTrigger and Framer's `whileInView` both read scroll position, and Lenis is the single source of truth for what that position is |
| **Plain CSS `@keyframes`** | Idle/ambient loops that must never stop: aurora background drift, floating cards, speaking-indicator bars, gradient text pan | Runs on the compositor thread, respects `prefers-reduced-motion` for free via a single media query, and — unlike JS-driven loops — keeps animating even under main-thread jank |

---

## 2. The 3D scenes

| Component | File | What it does |
|---|---|---|
| **Animated Globe** | `components/three/animated-globe.tsx` | A dotted-sphere globe (Fibonacci-distributed points, not a texture) with six city markers and great-circle arcs between them, rendered with a real orbiting camera (not a rotating object) and a Bloom post-process pass for the arc glow |
| **Particle Field** | `components/three/particle-field.tsx` | A 500-point ambient cloud that drifts opposite the cursor — mouse-driven parallax depth without per-particle physics |
| **Neural Network** | `components/three/neural-network.tsx` | A literal layered network (4→6→6→3 nodes) with signal pulses animating along a subset of edges — the Agent Company from AI_SYSTEM.md, rendered as what it actually is |
| **Knowledge Graph orb** | `components/three/network-orb.tsx` | The recurring brand object: a Fibonacci-sphere node cluster with nearest-neighbor edges and ambient Sparkles, used on the landing hero |

**Animated camera, specifically:** the Globe's camera is the one 3D scene where the
*camera itself* moves (an elliptical orbit via `useFrame` mutating `camera.position` and
calling `camera.lookAt`), rather than rotating the scene's object group — a deliberately
different technique from the other three scenes, chosen because a moving camera around
a globe reads as "you're looking at a planet," while a spinning globe under a fixed
camera reads as a toy on a turntable. Both are used elsewhere in this app on purpose;
here the camera move is what "Apple Vision Pro" actually looks like.

---

## 3. Depth, without a single new dependency

"Depth" in this app comes from four independent layers stacking, not from one clever
trick:

1. **Z-index atmosphere** — `AmbientBackground` (`-z-10`, fixed) — aurora blobs + grid +
   film grain, shared by every route.
2. **Mouse parallax** — `hooks/use-mouse-parallax.ts` — the ambient blobs now drift a
   few pixels opposite the cursor (nearer-feeling blobs move more), and the particle
   field does the same in 3D. One hook, two consumers, same physical metaphor.
3. **Scroll parallax** — the landing hero's 3D orb and text move at different rates as
   you scroll past them (`useScroll`/`useTransform` in `components/landing/hero.tsx`),
   the classic multi-plane parallax.
4. **Cursor-tilt depth** — `TiltCard` rotates in 3D toward the cursor with a
   perspective transform and a cursor-following specular highlight, so individual cards
   feel like physical objects with volume, not flat images.

---

## 4. Floating cards & glass panels

- **`TiltCard`** (`components/motion/tilt-card.tsx`) now takes an optional `floating`
  prop — when set, the card gets a continuous idle bob (the CSS `.animate-float`
  keyframe, staggered per-card via `floatDelay`) *underneath* its Framer-Motion-driven
  cursor tilt. Two different technologies, two different DOM nodes, so they never fight
  over the same `transform`.
- **`GlassPanel`** (`components/motion/glass-panel.tsx`) adds a diagonal light-sweep
  that plays on hover — purely `whileHover`-triggered, so it never depends on an idle
  loop staying alive; it simply can't get stuck, because it only ever runs in direct
  response to a user's cursor being there.

---

## 5. 3D page transitions — and why they use `template.tsx`, not `AnimatePresence`

Every internal route gets a 3D perspective entrance (`app/(app)/template.tsx`): a slight
`rotateX` tilt and vertical drift that resolves to identity on mount. This uses Next.js's
`template.tsx` convention — which **remounts on every navigation**, unlike `layout.tsx`
— instead of wrapping routes in `<AnimatePresence>`.

This is a direct lesson from earlier in this build: an `AnimatePresence` with
`mode="wait"` (or any pattern that gates new content behind an old element's *exit*
animation finishing) is a page that can hang completely if that exit animation ever
stalls — which is exactly what happened with this app's boot preloader and had to be
fixed. A `template.tsx` entrance has no exit to wait on at all: the old tree is simply
gone, the new one mounts, and the entrance plays immediately, every time, unconditionally.
For anything called "3D transitions" on a page users actually have to navigate through,
that guarantee mattered more than the marginal polish of animating the outgoing page too.

---

## 6. Reliability rules, and what actually broke while building this

Every rule below reflects a real, reproduced bug from earlier in this project's
sessions, not a theoretical concern:

1. **Idle/ambient animation is CSS, not `requestAnimationFrame`.** The original boot
   preloader used a hand-rolled rAF loop to drive its progress ring; in an environment
   where the tab isn't composited, rAF can be suspended indefinitely, freezing the
   overlay at full opacity and silently blocking every click underneath it. It was
   rewritten onto `setInterval`/`setTimeout` with a hard safety-timeout ceiling. Every
   subsequent "live" sequence in this app (Scenario Engine, AI Boardroom, Digital Twin's
   freshness ticks) follows the same rule from the start, via the shared
   `hooks/use-timeouts.ts` hook.
2. **Never gate new content behind an exit animation.** `mode="wait"` on
   `AnimatePresence` was removed everywhere it previously gated primary content — see
   §5. The same logic is why page transitions use `template.tsx` here.
3. **Idle CSS loops respect `prefers-reduced-motion` globally**, and the four
   WebGL scenes each swap to a static gradient fallback under that same preference
   (`hooks/use-reduced-motion.ts`) — a canvas's `useFrame` loop is invisible to CSS media
   queries, so it needs an explicit opt-out that CSS can't provide for free.
4. **Two independently-animated properties never share one DOM node.** The mouse-
   parallax-driven ambient blobs and their CSS `aurora-drift` keyframe live on two
   nested `<div>`s specifically because both would otherwise animate the same
   `transform` and silently overwrite each other every frame.
