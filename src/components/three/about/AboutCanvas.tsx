"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { isCovered, onCovered } from "@/lib/covered";
import { measureFrame, useResolution } from "@/lib/resolution";
import { screenHeight } from "@/lib/screen";
import { skipShaderLogs } from "@/components/three/prepare";
import { Earth } from "@/components/three/about/Earth";
import { Satellite } from "@/components/three/about/Satellite";
import { ease, type AboutProgress } from "@/components/three/about/shared";

const STAR_COUNT = 620;

/** Takes over from the hero's stars once About has covered it. */
function Stars({ progress }: { progress: RefObject<AboutProgress> }) {
  const material = useRef<THREE.PointsMaterial>(null);
  const geometry = useMemo(() => {
    let seed = 23;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const position = new Float32Array(STAR_COUNT * 3);
    const color = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      position.set([(random() - 0.5) * 64, (random() - 0.5) * 36, -36 - random() * 8], i * 3);
      const strength = 0.16 + 0.8 * Math.pow(random(), 4);
      color.set([strength * 0.9, strength * 0.95, strength], i * 3);
    }
    const points = new THREE.BufferGeometry();
    points.setAttribute("position", new THREE.BufferAttribute(position, 3));
    points.setAttribute("color", new THREE.BufferAttribute(color, 3));
    return points;
  }, []);
  useFrame(() => {
    if (material.current && progress.current) {
      material.current.opacity = ease(-0.72, -0.35, progress.current.phase);
    }
  });
  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        ref={material}
        size={1.7}
        sizeAttenuation={false}
        vertexColors
        transparent
        opacity={0}
        depthWrite={false}
      />
    </points>
  );
}

function ScrollProgress({
  progress,
  sectionRef,
  phasesRef,
}: {
  progress: RefObject<AboutProgress>;
  sectionRef: RefObject<HTMLElement | null>;
  phasesRef: RefObject<HTMLElement | null>;
}) {
  useFrame((state, delta) => {
    measureFrame(performance.now());
    const section = sectionRef.current;
    const phases = phasesRef.current;
    if (!section || !phases || !progress.current) return;
    const rise = 1 - section.getBoundingClientRect().top / screenHeight();
    const box = phases.getBoundingClientRect();
    const phase = -box.top / (box.height / 4);
    progress.current.rise = rise;
    // Follow closely, but jump when a link lands far away.
    const far = Math.abs(phase - progress.current.phase) > 2;
    progress.current.phase = far
      ? phase
      : THREE.MathUtils.damp(progress.current.phase, phase, 9, Math.min(delta, 0.05));
  }, -1);
  return null;
}

type AboutCanvasProps = {
  sectionRef: RefObject<HTMLElement | null>;
  phasesRef: RefObject<HTMLElement | null>;
  hostRef: RefObject<HTMLElement | null>;
  /** Reports whether Earth can be drawn; false brings in the still. */
  onEarth: (drawn: boolean) => void;
};

/** One continuous scene behind About: Earth in the intro, then a satellite built phase by phase. */
export default function AboutCanvas({ sectionRef, phasesRef, hostRef, onEarth }: AboutCanvasProps) {
  const onFail = useCallback(() => onEarth(false), [onEarth]);
  const progress = useRef<AboutProgress>({ rise: 0, phase: -3 });
  const [active, setActive] = useState(false);
  const resolution = useResolution();

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let onScreen = false;
    const sync = () => {
      const covered = isCovered();
      host.style.visibility = covered ? "hidden" : "";
      setActive(onScreen && !covered && document.visibilityState === "visible");
    };
    const stop = onCovered(sync);
    const observer = new IntersectionObserver(
      (entries) => {
        onScreen = Boolean(entries[entries.length - 1]?.isIntersecting);
        sync();
      },
      { rootMargin: "12% 0px" },
    );
    observer.observe(host);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      stop();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [hostRef]);

  return (
    <Canvas
      dpr={resolution}
      shadows="percentage"
      frameloop={active ? "always" : "never"}
      resize={{ scroll: false }}
      camera={{ position: [0, 0, 10], fov: 35, near: 0.5, far: 80 }}
      gl={{ antialias: true, alpha: true, stencil: false, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        skipShaderLogs(gl);
        gl.toneMappingExposure = 1.05;
        // The browser can drop a scene when graphics memory runs out, and may restore it later.
        gl.domElement.addEventListener("webglcontextlost", () => {
          if (gl.domElement.isConnected) onEarth(false);
        });
        gl.domElement.addEventListener("webglcontextrestored", () => onEarth(true));
      }}
    >
      <ScrollProgress progress={progress} sectionRef={sectionRef} phasesRef={phasesRef} />
      <Stars progress={progress} />
      <Earth progress={progress} onFail={onFail} />
      <Suspense fallback={null}>
        {/* Reflections for the satellite: a warm sun, a cool rim, and blue light from Earth below. */}
        <Environment resolution={256} frames={1} environmentIntensity={1}>
          <color attach="background" args={["#1b2029"]} />
          <Lightformer form="rect" intensity={13} color="#fff2de" position={[-7, 4, 3]} scale={[4, 3.4, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[1, 2, 8]} scale={[10, 5, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2.2} color="#fff4e4" position={[-8, -1, -1]} scale={[5, 9, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={3} color="#dfeaff" position={[8, 2, 1]} scale={[2, 8, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.5} color="#86aee6" position={[0, -7, 1]} scale={[18, 12, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={4} color="#fff6e8" position={[-2, 8, -3]} scale={[8, 3, 1]} target={[0, 0, 0]} />
        </Environment>
        <Satellite progress={progress} />
      </Suspense>
    </Canvas>
  );
}
