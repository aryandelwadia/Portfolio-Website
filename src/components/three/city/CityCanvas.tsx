"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { whenStill } from "@/lib/whenStill";
import { ease, pause, retry } from "@/components/three/about/shared";
import { BLOCKS, buildCity, type BlockName, type Placed } from "@/components/three/city/layout";
import { cloudNoise } from "@/components/three/city/noise";
import { focus, travel, type OpenShot } from "@/components/three/city/route";
import * as shaders from "@/components/three/city/shaders";

const BASE = "/models/city";
/** Browsers keep these files for a week. Raise this whenever a file in public/models/city changes. */
const VERSION = "?v=4";
const TEXTURED = ["Market", "GroundM", "Hospital", "GroundH"] as const;
/** Where the wet ground of each landmark was baked from. */
const WET_EYE: Record<string, THREE.Vector3> = {
  GroundM: new THREE.Vector3(-30, 6.4, 41),
  GroundH: new THREE.Vector3(136, 8.5, 37),
};
const VERTEX_LIT = ["Small", "People", "Trees", "Sign", "ThinM", "ThinH", "Beacon"] as const;

/** Position in the section, in stops: 0 skyline, 1 market, 2 hospital. Negative while diving in. */
export type CityProgress = RefObject<number>;

async function loadAtlas(name: string) {
  const loader = new THREE.ImageBitmapLoader();
  loader.setOptions({ imageOrientation: "none", premultiplyAlpha: "none", colorSpaceConversion: "none" });
  const map = new THREE.Texture(await loader.loadAsync(`${BASE}/${name.toLowerCase()}.webp${VERSION}`));
  map.flipY = false;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;
  return map;
}

type CityProps = { progress: CityProgress; shot: RefObject<OpenShot>; onReady: () => void; onFail: () => void };

function City({ progress, shot, onReady, onFail }: CityProps) {
  const { gl, scene, camera } = useThree();
  const model = useGLTF(`${BASE}/city.glb${VERSION}`, "/models/room/draco/");
  const kit = useGLTF(`${BASE}/streets.glb${VERSION}`, "/models/room/draco/");
  const [maps, setMaps] = useState<THREE.Texture[] | null>(null);
  const world = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0, ex: 0, ey: 0 });
  const eased = useRef<number | null>(null);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const loaded = await Promise.all([...TEXTURED, "Blocks"].map((name) => retry(() => loadAtlas(name))));
      for (const map of loaded) {
        if (cancelled) return;
        gl.initTexture(map);
        await pause(60);
      }
      if (!cancelled) setMaps(loaded);
    };
    load().catch((error) => {
      if (cancelled) return;
      console.warn("The city could not be loaded", error);
      onFail();
    });
    return () => {
      cancelled = true;
    };
  }, [gl, onFail]);

  const shared = useMemo(() => ({ uTime: { value: 0 } }), []);

  const streets = useMemo(() => {
    if (!maps) return null;
    const plan = buildCity();
    const group = new THREE.Group();
    const shape = (name: string) => (kit.scene.getObjectByName(name) as THREE.Mesh).geometry;
    const place = (geometry: THREE.BufferGeometry, material: THREE.Material, { matrices, looks }: Placed) => {
      const own = geometry.clone();
      own.setAttribute("aLook", new THREE.InstancedBufferAttribute(new Float32Array(looks), 4));
      const mesh = new THREE.InstancedMesh(own, material, matrices.length / 16);
      mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(matrices), 16);
      mesh.frustumCulled = false;
      group.add(mesh);
    };
    const lit = new THREE.ShaderMaterial({
      defines: { LIT: "" },
      vertexShader: shaders.bakedVertex,
      fragmentShader: shaders.bakedFragment,
      uniforms: { ...shared, uPulse: { value: 0 }, uEye: { value: new THREE.Vector3() } },
      side: THREE.DoubleSide,
    });
    for (const [name, { all, near }] of Object.entries(plan.blocks)) {
      const { tile, cell } = BLOCKS[name as BlockName];
      const walls = new THREE.ShaderMaterial({
        vertexShader: shaders.buildingVertex,
        fragmentShader: shaders.buildingFragment,
        uniforms: {
          ...shared,
          uMap: { value: maps[TEXTURED.length] },
          uTile: { value: new THREE.Vector2(tile % 4, Math.floor(tile / 4)) },
          uCell: { value: new THREE.Vector2(...cell) },
        },
      });
      place(shape(`S_${name}`), walls, all);
      if (near.matrices.length) place(shape(`K_${name}`), lit, near);
    }
    const car = { vertexShader: shaders.carVertex, fragmentShader: shaders.carFragment, uniforms: shared, side: THREE.DoubleSide };
    const still = new THREE.ShaderMaterial(car);
    const moving = new THREE.ShaderMaterial({ ...car, defines: { MOVING: "" } });
    for (const [name, list] of Object.entries(plan.parked)) place(shape(name), still, list);
    for (const [name, { starts, runs, tints }] of Object.entries(plan.traffic)) {
      const source = shape(name);
      const geometry = new THREE.InstancedBufferGeometry();
      geometry.index = source.index;
      for (const key of ["position", "normal", "color"]) geometry.setAttribute(key, source.getAttribute(key));
      geometry.setAttribute("aStart", new THREE.InstancedBufferAttribute(new Float32Array(starts), 3));
      geometry.setAttribute("aRun", new THREE.InstancedBufferAttribute(new Float32Array(runs), 4));
      geometry.setAttribute("aLook", new THREE.InstancedBufferAttribute(new Float32Array(tints), 3));
      geometry.instanceCount = starts.length / 3;
      const mesh = new THREE.Mesh(geometry, moving);
      mesh.frustumCulled = false;
      group.add(mesh);
    }
    const post = new THREE.CylinderGeometry(0.05, 0.09, 7.4, 6).translate(0, 3.7, 0);
    post.setAttribute("color", new THREE.BufferAttribute(new Float32Array(post.getAttribute("position").count * 3).fill(0.13), 3));
    const spots: Placed = { matrices: [], looks: [] };
    for (let i = 0; i < plan.posts.length; i += 2) {
      spots.matrices.push(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, plan.posts[i], 0, plan.posts[i + 1], 1);
      spots.looks.push(0, 0, 0, 0);
    }
    place(post, lit, spots);
    return { group, plan };
  }, [maps, kit, shared]);

  const city = useMemo(() => {
    if (!streets) return null;
    const { plan } = streets;
    const floor = new THREE.CanvasTexture(plan.ground);
    floor.colorSpace = THREE.SRGBColorSpace;
    floor.anisotropy = 8;
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(plan.map.width, plan.map.depth).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        vertexShader: shaders.worldVertex,
        fragmentShader: shaders.groundFragment,
        uniforms: { ...shared, uMap: { value: floor } },
      }),
    );
    ground.position.set(plan.map.x, -0.35, plan.map.z);
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(2400, 32, 24),
      new THREE.ShaderMaterial({
        vertexShader: shaders.worldVertex,
        fragmentShader: shaders.skyFragment,
        uniforms: shared,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    );
    // Drawn after the buildings, which hide most of both.
    ground.renderOrder = 0.5;
    sky.renderOrder = 0.6;
    const lights = new THREE.Points(
      plan.points,
      new THREE.ShaderMaterial({
        vertexShader: shaders.pointVertex,
        fragmentShader: shaders.pointFragment,
        uniforms: { ...shared, uScale: { value: 1000 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    lights.frustumCulled = false;
    lights.renderOrder = 2;
    return { ground, sky, lights };
  }, [streets, shared]);

  const landmarks = useMemo(() => {
    if (!maps) return null;
    const copy = model.scene.clone(true);
    const dress = (name: string, material: THREE.Material, order = 0) =>
      copy.getObjectByName(name)?.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        child.material = material;
        child.renderOrder = order;
      });
    TEXTURED.forEach((name, index) =>
      dress(
        name,
        new THREE.ShaderMaterial({
          vertexShader: shaders.bakedVertex,
          fragmentShader: shaders.bakedFragment,
          defines: name in WET_EYE ? { WET: "" } : {},
          uniforms: {
            ...shared,
            uMap: { value: maps[index] },
            uPulse: { value: 0 },
            uEye: { value: WET_EYE[name] ?? new THREE.Vector3() },
          },
          side: THREE.DoubleSide,
        }),
      ),
    );
    VERTEX_LIT.forEach((name) =>
      dress(
        name,
        new THREE.ShaderMaterial({
          defines: { LIT: "" },
          vertexShader: shaders.bakedVertex,
          fragmentShader: shaders.bakedFragment,
          uniforms: { ...shared, uPulse: { value: name === "Beacon" ? 1 : 0 }, uEye: { value: new THREE.Vector3() } },
          side: THREE.DoubleSide,
        }),
      ),
    );
    dress(
      "Glass",
      new THREE.ShaderMaterial({
        vertexShader: shaders.worldVertex,
        fragmentShader: shaders.glassFragment,
        uniforms: shared,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
      }),
      1,
    );
    return copy;
  }, [maps, model, shared]);

  const clouds = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: shaders.coverVertex,
        fragmentShader: shaders.cloudFragment,
        uniforms: { ...shared, uFall: { value: 0 }, uAspect: { value: 1 }, uNoise: { value: cloudNoise() } },
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    [shared],
  );
  const cover = useRef<THREE.Mesh>(null);

  // One hidden frame, so nothing is compiled or uploaded during the dive.
  useEffect(() => {
    if (!landmarks || !city) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    const warm = () => {
      if (cancelled) return;
      stop = whenStill(() => {
        if (world.current) world.current.visible = true;
        if (cover.current) cover.current.visible = true;
        gl.render(scene, camera);
        onReady();
      });
    };
    // Shaders compile in the background first, so that frame is short.
    gl.compileAsync(scene, camera).then(warm, warm);
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [landmarks, city, gl, scene, camera, onReady]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const goal = progress.current ?? -2;
    const before = eased.current;
    const at = before === null || Math.abs(goal - before) > 1.6 ? goal : THREE.MathUtils.damp(before, goal, 9, delta);
    eased.current = at;
    const p = pointer.current;
    p.ex = THREE.MathUtils.damp(p.ex, p.x, 2.6, delta);
    p.ey = THREE.MathUtils.damp(p.ey, p.y, 2.6, delta);
    const aspect = state.size.width / state.size.height;
    shared.uTime.value += delta;

    // -1 the clouds begin to gather, -0.55 nothing else is visible, -0.1 they are gone.
    const fall = THREE.MathUtils.clamp((at + 1) / 0.92, 0, 1);
    clouds.uniforms.uFall.value = fall;
    clouds.uniforms.uAspect.value = aspect;
    if (cover.current) cover.current.visible = fall > 0 && fall < 1;
    if (world.current) world.current.visible = fall > 0.44;
    travel(state.camera as THREE.PerspectiveCamera, -0.7 + ease(-0.7, 0.02, at) * 0.7 + Math.max(at, 0), aspect, p.ex, p.ey);
    focus(state.camera as THREE.PerspectiveCamera, shot.current, state.size.width >= 1024, aspect, p.ex, p.ey, delta);
    if (city) (city.lights.material as THREE.ShaderMaterial).uniforms.uScale.value =
      (state.size.height * state.gl.getPixelRatio()) / 0.73;
  });

  return (
    <>
      <group ref={world}>
        {city && streets ? (
          <>
            <primitive object={city.sky} />
            <primitive object={city.ground} />
            <primitive object={streets.group} />
            <primitive object={city.lights} />
          </>
        ) : null}
        {landmarks ? <primitive object={landmarks} /> : null}
      </group>
      <mesh ref={cover} material={clouds} frustumCulled={false} renderOrder={10}>
        <planeGeometry args={[2, 2]} />
      </mesh>
    </>
  );
}

type CityCanvasProps = CityProps & { hostRef: RefObject<HTMLElement | null>; onLost: (lost: boolean) => void };

export default function CityCanvas({ hostRef, onLost, ...city }: CityCanvasProps) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let onScreen = false;
    const sync = () => setActive(onScreen && document.visibilityState === "visible");
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting);
      sync();
    });
    observer.observe(host);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [hostRef]);

  return (
    <Canvas
      flat
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      resize={{ scroll: false }}
      camera={{ position: [30, 420, 470], fov: 46, near: 0.8, far: 3200 }}
      gl={{ antialias: true, alpha: true, stencil: false, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", () => {
          if (gl.domElement.isConnected) onLost(true);
        });
        gl.domElement.addEventListener("webglcontextrestored", () => onLost(false));
      }}
    >
      <Suspense fallback={null}>
        <City {...city} />
      </Suspense>
    </Canvas>
  );
}
