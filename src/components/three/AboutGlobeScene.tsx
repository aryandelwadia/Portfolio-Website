"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";

let registered = false;

/** NASA Blue Marble maps via three.js examples (jsDelivr). */
const TEXTURES = {
  day: "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/planets/earth_atmos_2048.jpg",
  normal:
    "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/planets/earth_normal_2048.jpg",
  specular:
    "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/planets/earth_specular_2048.jpg",
  clouds:
    "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/planets/earth_clouds_1024.png",
} as const;

type GlobeProps = {
  scrollProgress: React.MutableRefObject<number>;
};

function EarthGlobe({ scrollProgress }: GlobeProps) {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const [dayMap, normalMap, specularMap, cloudsMap] = useTexture([
    TEXTURES.day,
    TEXTURES.normal,
    TEXTURES.specular,
    TEXTURES.clouds,
  ]);

  useMemo(() => {
    dayMap.colorSpace = THREE.SRGBColorSpace;
    cloudsMap.colorSpace = THREE.SRGBColorSpace;
    [dayMap, normalMap, specularMap, cloudsMap].forEach((map) => {
      map.anisotropy = 1;
    });
  }, [dayMap, normalMap, specularMap, cloudsMap]);

  useFrame((_, delta) => {
    const t = scrollProgress.current;
    const targetY = t * Math.PI * 2.4;

    if (earthRef.current) {
      earthRef.current.rotation.y = THREE.MathUtils.damp(
        earthRef.current.rotation.y,
        targetY,
        4,
        delta,
      );
      earthRef.current.rotation.x = THREE.MathUtils.damp(
        earthRef.current.rotation.x,
        0.22 + t * 0.12,
        4,
        delta,
      );
    }

    if (cloudsRef.current) {
      cloudsRef.current.rotation.y = THREE.MathUtils.damp(
        cloudsRef.current.rotation.y,
        targetY * 1.12,
        3.5,
        delta,
      );
      cloudsRef.current.rotation.y += delta * 0.015;
    }

    if (groupRef.current) {
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        t * 0.15,
        3,
        delta,
      );
    }
  });

  return (
    <group ref={groupRef} scale={1.45} position={[0, 0, 0]}>
      <mesh scale={1.08}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color="#3b82f6"
          transparent
          opacity={0.14}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={earthRef}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshPhongMaterial
          map={dayMap}
          normalMap={normalMap}
          specularMap={specularMap}
          specular={new THREE.Color("#335577")}
          shininess={12}
        />
      </mesh>

      <mesh ref={cloudsRef} scale={1.015}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhongMaterial
          map={cloudsMap}
          transparent
          opacity={0.4}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function GlobeLights() {
  return (
    <>
      <ambientLight intensity={0.22} />
      <directionalLight position={[4.5, 1.8, 2.5]} intensity={2.4} color="#ffffff" />
      <directionalLight position={[-3, -1, -2]} intensity={0.35} color="#60a5fa" />
    </>
  );
}

export type AboutGlobeSceneProps = {
  sectionRef: React.RefObject<HTMLElement | null>;
};

/**
 * Realistic Earth that revolves with About-section scroll progress.
 */
export default function AboutGlobeScene({ sectionRef }: AboutGlobeSceneProps) {
  const reduced = useReducedMotion();
  const progress = useRef(0);
  const [frameloop, setFrameloop] = useState<"always" | "never">("never");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (!registered) {
      gsap.registerPlugin(ScrollTrigger);
      registered = true;
    }

    if (reduced) {
      progress.current = 0.15;
      return;
    }

    const onScreenRef = { current: false };

    const syncLoop = () => {
      setFrameloop(
        onScreenRef.current && document.visibilityState === "visible" ? "always" : "never",
      );
    };

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      scrub: 0.6,
      onUpdate: (self) => {
        progress.current = self.progress;
      },
    });

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreenRef.current = Boolean(entry?.isIntersecting);
        syncLoop();
      },
      { threshold: 0.02, rootMargin: "12% 0px" },
    );
    io.observe(section);

    document.addEventListener("visibilitychange", syncLoop);

    return () => {
      st.kill();
      io.disconnect();
      document.removeEventListener("visibilitychange", syncLoop);
    };
  }, [sectionRef, reduced]);

  return (
    <Canvas
      frameloop={frameloop}
      dpr={[1, 1.25]}
      camera={{ position: [0, 0, 7.2], fov: 35 }}
      gl={{
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
      }}
      className="h-full w-full bg-black"
      style={{ background: "#000000" }}
    >
      <GlobeLights />
      <Suspense fallback={null}>
        <EarthGlobe scrollProgress={progress} />
      </Suspense>
    </Canvas>
  );
}
