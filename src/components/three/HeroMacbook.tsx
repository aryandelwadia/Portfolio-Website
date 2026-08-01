"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const MODEL_PATH = "/models/MacBookAir_2K.glb";

function MacbookModel({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const { scene } = useGLTF(MODEL_PATH);

  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((mat) => {
          if (mat && "envMapIntensity" in mat) {
            (mat as THREE.MeshStandardMaterial).envMapIntensity = 0.6;
          }
        });
      }
    });
    return clone;
  }, [scene]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useFrame(() => {
    if (!group.current) return;

    const baseY = -0.28;
    const baseX = 0.06;

    if (reduced) {
      group.current.rotation.y = baseY;
      group.current.rotation.x = baseX;
      return;
    }

    const targetY = baseY + pointer.current.x * 0.32;
    const targetX = baseX + pointer.current.y * 0.14;
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, targetY, 0.06);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, targetX, 0.06);
  });

  return (
    <Float
      speed={reduced ? 0 : 1.1}
      rotationIntensity={reduced ? 0 : 0.08}
      floatIntensity={reduced ? 0 : 0.28}
    >
      <group ref={group} position={[0.1, -0.95, 0]} scale={0.78}>
        <primitive object={model} />
      </group>
    </Float>
  );
}

function Scene({ reduced }: { reduced: boolean }) {
  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 5, 3]} intensity={1.2} color="#ffffff" />
      <directionalLight position={[-3, 2, -1]} intensity={0.4} color="#c7d2fe" />
      <pointLight position={[0, 2, 2.5]} intensity={0.5} color="#93c5fd" />
      <Suspense fallback={null}>
        <MacbookModel reduced={reduced} />
      </Suspense>
      <ContactShadows
        position={[0, -1.25, 0]}
        opacity={0.32}
        scale={7}
        blur={2.5}
        far={4}
      />
    </>
  );
}

export default function HeroMacbook() {
  const reduced = useReducedMotion();

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0.45, 0.7, 5.6], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <Scene reduced={reduced} />
    </Canvas>
  );
}

useGLTF.preload(MODEL_PATH);
