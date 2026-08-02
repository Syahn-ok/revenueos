const LAYERS = [4, 6, 6, 3];
const COLORS = ["#c8cdd6", "#8891a0", "#565d6b"];

function buildNodes() {
  return LAYERS.map((count, li) => {
    const x = 40 + li * 96;
    return Array.from({ length: count }, (_, i) => ({
      x,
      y: 150 + (i - (count - 1) / 2) * 34,
      color: COLORS[(li + i) % COLORS.length],
    }));
  });
}

function buildEdges(nodes: ReturnType<typeof buildNodes>) {
  const edges: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let li = 0; li < nodes.length - 1; li++) {
    nodes[li].forEach((a) => {
      nodes[li + 1].forEach((b) => {
        edges.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
      });
    });
  }
  return edges;
}

const NODES = buildNodes();
const EDGES = buildEdges(NODES);
const FLOW_EDGES = [4, 12, 20, 40, 55, 70].map((i) => EDGES[i % EDGES.length]);

/** Pure CSS/SVG stand-in for a live neural-network visualization — zero WebGL
 *  and zero per-frame JS, so mounting it never competes with the rest of the
 *  page for the main thread (the previous R3F version did, causing both the
 *  late-appearing scene and the entrance blur transition getting stuck). */
export function LiteNeuralGraph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 330 300" className={className} fill="none">
      {EDGES.map((e, i) => (
        <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke="white" strokeOpacity={0.08} strokeWidth={1} />
      ))}
      {FLOW_EDGES.map((e, i) => (
        <line
          key={`flow-${i}`}
          x1={e.x1}
          y1={e.y1}
          x2={e.x2}
          y2={e.y2}
          stroke="var(--cyan)"
          strokeOpacity={0.7}
          strokeWidth={1.5}
          strokeDasharray="5 9"
          style={{ animation: "flow-dash 2.4s linear infinite", animationDelay: `${i * 0.3}s` }}
        />
      ))}
      {NODES.flat().map((n, i) => (
        <circle
          key={i}
          cx={n.x}
          cy={n.y}
          r={5}
          fill={n.color}
          className="animate-float"
          style={{
            animationDuration: `${4 + (i % 3)}s`,
            animationDelay: `${(i % 5) * 0.2}s`,
            transformOrigin: `${n.x}px ${n.y}px`,
          }}
        />
      ))}
    </svg>
  );
}
