"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMouseParallax } from "@/hooks/use-mouse-parallax";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { useInView } from "@/hooks/use-in-view";

function randomCloud(count: number, spread: number) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * spread;
    positions[i * 3 + 1] = (Math.random() - 0.5) * spread * 0.6;
    positions[i * 3 + 2] = (Math.random() - 0.5) * spread * 0.5;
  }
  return positions;
}

function Cloud() {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => randomCloud(260, 9), []);
  const mouse = useMouseParallax();

  useFrame((state, delta) => {
    if (!points.current) return;
    points.current.rotation.y += delta * 0.015;
    // Mouse-driven parallax: the whole field drifts opposite the cursor,
    // giving a subtle sense of depth without any per-particle physics.
    points.current.position.x += (mouse.x * 0.4 - points.current.position.x) * 0.02;
    points.current.position.y += (-mouse.y * 0.25 - points.current.position.y) * 0.02;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#c8cdd6" size={0.02} sizeAttenuation transparent opacity={0.55} />
    </points>
  );
}

/** A full-bleed, mouse-reactive ambient particle layer — depth via parallax
 *  rather than heavy geometry, meant to sit behind content (pointer-events
 *  disabled at the DOM layer by the caller). */
export function ParticleField({ className }: { className?: string }) {
  const reducedMotion = usePrefersReducedMotion();
  const { ref, inView, hasBeenInView } = useInView<HTMLDivElement>();

  if (reducedMotion || !hasBeenInView) return <div ref={ref} className={className} />;

  return (
    <div ref={ref} className={className}>
      <Canvas
        dpr={1}
        camera={{ position: [0, 0, 5], fov: 50 }}
        gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
        frameloop={inView ? "always" : "never"}
      >
        <Cloud />
      </Canvas>
    </div>
  );
}
