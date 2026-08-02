"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { QuadraticBezierLine } from "@react-three/drei";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { useInView } from "@/hooks/use-in-view";

const RADIUS = 2.2;

function latLongToVector3(lat: number, lon: number, radius: number) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

const CITIES: { name: string; lat: number; lon: number }[] = [
  { name: "Austin", lat: 30.3, lon: -97.7 },
  { name: "San Francisco", lat: 37.7, lon: -122.4 },
  { name: "New York", lat: 40.7, lon: -74.0 },
  { name: "London", lat: 51.5, lon: -0.1 },
  { name: "Singapore", lat: 1.3, lon: 103.8 },
  { name: "Sydney", lat: -33.9, lon: 151.2 },
];

const ARCS: [number, number][] = [
  [0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5],
];

function dottedSpherePositions(count: number, radius: number) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = ((1 + Math.sqrt(5)) * Math.PI) * i;
    const v = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(radius);
    positions.set([v.x, v.y, v.z], i * 3);
  }
  return positions;
}

function GlobeScene() {
  const group = useRef<THREE.Group>(null);
  // Kept deliberately light: no post-processing pass (Bloom was the single
  // most expensive part of this scene — a full extra render pass per frame)
  // and a modest point count, since this scene sits behind the fold on the
  // landing page and reliability matters more here than density.
  const positions = useMemo(() => dottedSpherePositions(320, RADIUS), []);
  const cityVecs = useMemo(() => CITIES.map((c) => latLongToVector3(c.lat, c.lon, RADIUS)), []);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.12;
  });

  return (
    <group ref={group}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#c8cdd6" size={0.03} sizeAttenuation transparent opacity={0.8} />
      </points>

      {cityVecs.map((v, i) => (
        <mesh key={i} position={v}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshBasicMaterial color="#8891a0" toneMapped={false} />
        </mesh>
      ))}

      {ARCS.map(([a, b], i) => {
        const start = cityVecs[a];
        const end = cityVecs[b];
        const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(RADIUS * 1.55);
        return (
          <QuadraticBezierLine
            key={i}
            start={start}
            end={end}
            mid={mid}
            color="#c8cdd6"
            lineWidth={1.1}
            transparent
            opacity={0.55}
            dashed
            dashScale={12}
          />
        );
      })}
    </group>
  );
}

/** Camera itself orbits (not just the scene) — a genuine animated-camera
 *  move, distinct from spinning the object group, giving real parallax
 *  between the near arcs and the far globe surface. */
function OrbitingCamera() {
  const { camera } = useThree();
  const t = useRef(0);
  useFrame((_, delta) => {
    t.current += delta * 0.05;
    camera.position.x = Math.sin(t.current) * 6.4;
    camera.position.z = Math.cos(t.current) * 6.4;
    camera.position.y = 1.2 + Math.sin(t.current * 0.6) * 0.6;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export function AnimatedGlobe({ className }: { className?: string }) {
  const reducedMotion = usePrefersReducedMotion();
  const { ref, inView, hasBeenInView } = useInView<HTMLDivElement>();

  if (reducedMotion || !hasBeenInView) {
    return (
      <div
        ref={ref}
        className={className}
        style={{ background: "radial-gradient(circle, rgba(200,205,214,0.25), transparent 70%)" }}
      />
    );
  }

  return (
    <div ref={ref} className={className}>
      <Canvas
        dpr={1}
        camera={{ position: [0, 1.2, 6.4], fov: 40 }}
        gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
        frameloop={inView ? "always" : "never"}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[5, 3, 5]} intensity={50} color="#c8cdd6" />
        <OrbitingCamera />
        <GlobeScene />
      </Canvas>
    </div>
  );
}
