"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { useInView } from "@/hooks/use-in-view";

const LAYERS = [4, 6, 6, 3];
const LAYER_SPACING = 1.6;
const COLORS = ["#c8cdd6", "#8891a0", "#565d6b"];
// Fewer simultaneous pulses — each one runs its own useFrame subscription,
// so this is a direct, linear cost, not just a visual density choice.
const PULSE_COUNT = 8;

function buildLayerPositions() {
  const layers: THREE.Vector3[][] = LAYERS.map((count, li) => {
    const x = (li - (LAYERS.length - 1) / 2) * LAYER_SPACING;
    return Array.from({ length: count }, (_, i) => {
      const y = (i - (count - 1) / 2) * 0.42;
      const z = (Math.random() - 0.5) * 0.3;
      return new THREE.Vector3(x, y, z);
    });
  });
  return layers;
}

function buildEdges(layers: THREE.Vector3[][]) {
  const edges: { a: THREE.Vector3; b: THREE.Vector3 }[] = [];
  for (let li = 0; li < layers.length - 1; li++) {
    layers[li].forEach((a) => {
      layers[li + 1].forEach((b) => {
        edges.push({ a, b });
      });
    });
  }
  return edges;
}

function Pulse({ a, b, delay, speed, color }: { a: THREE.Vector3; b: THREE.Vector3; delay: number; speed: number; color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = ((clock.elapsedTime * speed + delay) % 1);
    ref.current.position.lerpVectors(a, b, t);
    const mat = ref.current.material as THREE.MeshBasicMaterial;
    mat.opacity = t < 0.1 ? t / 0.1 : t > 0.85 ? (1 - t) / 0.15 : 1;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.028, 6, 6]} />
      <meshBasicMaterial color={color} transparent toneMapped={false} />
    </mesh>
  );
}

function NetGroup() {
  const group = useRef<THREE.Group>(null);
  const layers = useMemo(buildLayerPositions, []);
  const edges = useMemo(() => buildEdges(layers), [layers]);
  const pulseEdges = useMemo(
    () =>
      Array.from({ length: PULSE_COUNT }, () => {
        const e = edges[Math.floor(Math.random() * edges.length)];
        return { ...e, delay: Math.random(), speed: 0.25 + Math.random() * 0.2, color: COLORS[Math.floor(Math.random() * COLORS.length)] };
      }),
    [edges]
  );

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.15) * 0.3;
    }
  });

  return (
    <group ref={group}>
      {edges.map((e, i) => (
        <Line key={i} points={[e.a, e.b]} color="#c8cdd6" transparent opacity={0.12} lineWidth={0.5} />
      ))}
      {layers.flat().map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshBasicMaterial color={COLORS[i % COLORS.length]} toneMapped={false} />
        </mesh>
      ))}
      {pulseEdges.map((p, i) => (
        <Pulse key={i} a={p.a} b={p.b} delay={p.delay} speed={p.speed} color={p.color} />
      ))}
    </group>
  );
}

/** A literal layered neural net — the Agent Company's thirteen specialists
 *  visualized as one connected reasoning system, with signal pulses
 *  animating along edges rather than a static wireframe. Unlit materials and
 *  a capped pulse count keep this cheap: it sits further down the landing
 *  page, but "further down" only helps once it's actually scrolled to. */
export function NeuralNetwork({ className }: { className?: string }) {
  const reducedMotion = usePrefersReducedMotion();
  const { ref, inView, hasBeenInView } = useInView<HTMLDivElement>();

  if (reducedMotion || !hasBeenInView) {
    return (
      <div
        ref={ref}
        className={className}
        style={{ background: "radial-gradient(circle, rgba(136,145,160,0.2), transparent 70%)" }}
      />
    );
  }

  return (
    <div ref={ref} className={className}>
      <Canvas
        dpr={1}
        camera={{ position: [0, 0, 6], fov: 42 }}
        gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
        frameloop={inView ? "always" : "never"}
      >
        <NetGroup />
      </Canvas>
    </div>
  );
}
