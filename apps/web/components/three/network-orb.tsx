"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line } from "@react-three/drei";
import * as THREE from "three";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { useInView } from "@/hooks/use-in-view";

const PALETTE = ["#c8cdd6", "#8891a0", "#565d6b"];

function generateNodes(count: number, radius: number) {
  const nodes: THREE.Vector3[] = [];
  for (let i = 0; i < count; i++) {
    // Fibonacci sphere distribution — even coverage without clustering at the poles.
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = ((1 + Math.sqrt(5)) * Math.PI) * i;
    nodes.push(
      new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(
        radius * (0.85 + Math.random() * 0.15)
      )
    );
  }
  return nodes;
}

function buildEdges(nodes: THREE.Vector3[], neighbors: number) {
  const edges: [THREE.Vector3, THREE.Vector3][] = [];
  nodes.forEach((a, i) => {
    const distances = nodes
      .map((b, j) => ({ j, d: i === j ? Infinity : a.distanceTo(b) }))
      .sort((x, y) => x.d - y.d)
      .slice(0, neighbors);
    distances.forEach(({ j }) => {
      if (j > i) edges.push([a, nodes[j]]);
    });
  });
  return edges;
}

function GraphGroup() {
  const group = useRef<THREE.Group>(null);
  // Trimmed from 46 to 32 nodes and switched to unlit (Basic) materials —
  // this scene is above-the-fold and mounts on every landing-page load, so
  // it gets the strictest budget of anything in the app.
  const nodes = useMemo(() => generateNodes(32, 2.4), []);
  const edges = useMemo(() => buildEdges(nodes, 2), [nodes]);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.06;
  });

  return (
    <group ref={group}>
      {edges.map(([a, b], i) => (
        <Line
          key={i}
          points={[a, b]}
          color="#c8cdd6"
          transparent
          opacity={0.16}
          lineWidth={0.6}
        />
      ))}
      {nodes.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.035 + (i % 3) * 0.01, 8, 8]} />
          <meshBasicMaterial color={PALETTE[i % PALETTE.length]} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * The recurring "brand object": a rotating knowledge-graph sphere used on the
 * landing hero and the Knowledge Graph page background. Deliberately the
 * lightest-weight scene in the app (unlit materials, no particle system, flat
 * DPR, no antialiasing) since it mounts immediately on every landing visit.
 */
export function NetworkOrb({ className }: { className?: string }) {
  const reducedMotion = usePrefersReducedMotion();
  const { ref, inView, hasBeenInView } = useInView<HTMLDivElement>();

  if (reducedMotion || !hasBeenInView) {
    return (
      <div
        ref={ref}
        className={className}
        style={{ background: "radial-gradient(circle, rgba(200,205,214,0.22), transparent 70%)" }}
      />
    );
  }

  return (
    <div ref={ref} className={className}>
      <Canvas
        dpr={1}
        camera={{ position: [0, 0, 6.2], fov: 42 }}
        gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
        frameloop={inView ? "always" : "never"}
      >
        <Float speed={1.4} rotationIntensity={0.5} floatIntensity={0.8}>
          <GraphGroup />
        </Float>
      </Canvas>
    </div>
  );
}
