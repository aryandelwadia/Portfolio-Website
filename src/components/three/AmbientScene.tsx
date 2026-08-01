"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";

function Ribbons() {
  const group = useRef<THREE.Group>(null);
  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.4, -0.8, 0),
      new THREE.Vector3(-1.1, 0.6, 0.4),
      new THREE.Vector3(0.2, -0.3, -0.2),
      new THREE.Vector3(1.4, 0.7, 0.3),
      new THREE.Vector3(2.6, -0.4, 0),
    ]);
  }, []);

  const tube = useMemo(() => new THREE.TubeGeometry(curve, 64, 0.035, 8, false), [curve]);

  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y = state.pointer.x * 0.2;
    group.current.rotation.x = state.pointer.y * 0.12;
  });

  return (
    <Float speed={1.1} rotationIntensity={0.2} floatIntensity={0.45}>
      <group ref={group}>
        <mesh geometry={tube}>
          <meshStandardMaterial color="#2563eb" metalness={0.2} roughness={0.35} transparent opacity={0.55} />
        </mesh>
        <mesh position={[0.2, 0.1, -0.4]}>
          <icosahedronGeometry args={[0.55, 0]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transmission={0.85}
            thickness={0.6}
            roughness={0.15}
            metalness={0}
            transparent
            opacity={0.9}
          />
        </mesh>
        <Sparkles count={18} scale={5} size={1.2} speed={0.25} opacity={0.35} color="#2563eb" />
      </group>
    </Float>
  );
}

export default function AmbientScene() {
  const reduced = useReducedMotion();
  if (reduced) return null;

  return (
    <Canvas
      dpr={[1, 1.25]}
      camera={{ position: [0, 0, 5], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 2]} intensity={0.9} color="#ffffff" />
      <pointLight position={[-2, -1, 1]} intensity={0.5} color="#2563eb" />
      <Ribbons />
    </Canvas>
  );
}
