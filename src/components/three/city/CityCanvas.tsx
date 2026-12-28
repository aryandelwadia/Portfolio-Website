"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { mapUrl } from "@/lib/phone";
import { calm } from "@/lib/calm";
import { measureFrame, useResolution } from "@/lib/resolution";
import { isSide } from "@/lib/screen";
import { ease, retry } from "@/components/three/about/shared";
import { BLOCKS, buildCity, CARS, type BlockName, type Placed } from "@/components/three/city/layout";
import { driving, standing, type Crowd } from "@/components/three/city/crowd";
import { cloudNoise } from "@/components/three/city/noise";
import { focus, LAST_STOP, SEAM, travel, type OpenShot } from "@/components/three/city/route";
import * as shaders from "@/components/three/city/shaders";
import { Hill } from "@/components/three/home/Hill";
import { HomeRoom, roomCamera } from "@/components/three/home/HomeRoom";
import { Metro } from "@/components/three/home/Metro";
import { Office } from "@/components/three/home/Office";
import type { Signal } from "@/components/three/home/shared";
import { skipShaderLogs, uploadInStrips, warmPieces } from "@/components/three/prepare";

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

/** Metres beyond which each kind of detail is smaller than a pixel or two. */
const REACH = { trim: 300, trimFromStation: 130, parked: 300, posts: 260, traffic: 700 };

/** Metres at which a parked car gives way to its next simpler model. */
const CAR_STEPS = [60, 140, REACH.parked];

/** Position in the journey, in stops (see route.ts). Negative while diving in. */
export type CityProgress = RefObject<number>;

async function loadAtlas(name: string) {
  const loader = new THREE.ImageBitmapLoader();
  loader.setOptions({ imageOrientation: "none", premultiplyAlpha: "none", colorSpaceConversion: "none" });
  const map = new THREE.Texture(await loader.loadAsync(mapUrl(`${BASE}/${name.toLowerCase()}.webp`) + VERSION));
  map.flipY = false;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;
  return map;
}

type CityProps = {
  progress: CityProgress;
  shot: RefObject<OpenShot>;
  signal: RefObject<Signal>;
  /** The page's terminal, laid over the monitor at OutFindr. */
  screen: RefObject<HTMLElement | null>;
  onReady: () => void;
  onFail: () => void;
};

/** Heading of the sun: over the city for the hill, then where the room's window will find it. */
const sunAt = (at: number, sun: THREE.Vector3) => {
  const heading = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(52, 117, THREE.MathUtils.smoothstep(at, 9, SEAM)));
  const height = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(1.5, 13, THREE.MathUtils.smoothstep(at, 9, SEAM)));
  sun.set(Math.cos(heading) * Math.cos(height), Math.sin(height), -Math.sin(heading) * Math.cos(height));
};

function City({ progress, shot, signal, screen, onReady, onFail }: CityProps) {
  const { gl, scene, camera } = useThree();
  const model = useGLTF(`${BASE}/city.glb${VERSION}`, "/models/room/draco/");
  const kit = useGLTF(`${BASE}/streets.glb${VERSION}`, "/models/room/draco/");
  const [maps, setMaps] = useState<THREE.Texture[] | null>(null);
  const world = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0, ex: 0, ey: 0 });
  const eased = useRef<number | null>(null);
  const now = useRef(-2);
  /** Everything that comes after the clouds. */
  const beyond = useRef<THREE.Group>(null);
  const groups = useRef<(THREE.Group | null)[]>([]);
  /** How many of the later scenes may load: each waits until the one before it is on the graphics card. */
  const [scenes, setScenes] = useState(0);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      // A finger leaves the screen without going back to the middle.
      if (event.pointerType === "touch") return;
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
        await uploadInStrips(gl, map, () => !cancelled);
      }
      // Laying out the streets takes a moment too.
      await calm();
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

  const shared = useMemo(() => ({ uTime: { value: 0 }, uDawn: { value: 0 }, uSun: { value: new THREE.Vector3(0.6, 0.03, -0.8) } }), []);
  const loaded = useMemo(() => {
    const prepare = async (index: number) => {
      await calm();
      // Compiled and uploaded out of sight, so nothing hitches when the camera arrives.
      await gl.compileAsync(scene, camera).catch(() => {});
      const group = groups.current[index];
      if (group) await warmPieces(gl, group, camera);
      await calm();
      setScenes((count) => Math.max(count, index + 2));
    };
    return [0, 1, 2, 3].map((index) => () => void prepare(index));
  }, [gl, scene, camera]);
  const view = useMemo(() => ({ frustum: new THREE.Frustum(), matrix: new THREE.Matrix4() }), []);

  const streets = useMemo(() => {
    if (!maps) return null;
    const plan = buildCity();
    const group = new THREE.Group();
    const crowds: Crowd[] = [];
    // Between the platforms only glimpses of the houses are left, past the train and through its windows.
    const trim = () => {
      const at = now.current;
      return THREE.MathUtils.lerp(REACH.trim, REACH.trimFromStation, ease(3, 3.6, at) * (1 - ease(7.05, 7.5, at)));
    };
    const shape = (name: string) => (kit.scene.getObjectByName(name) as THREE.Mesh).geometry;
    const place = (geometry: THREE.BufferGeometry, material: THREE.Material, { matrices, looks }: Placed, reach?: () => number, from?: Float32Array) => {
      const own = geometry.clone();
      const look = new THREE.InstancedBufferAttribute(new Float32Array(looks), 4);
      own.setAttribute("aLook", look);
      const mesh = new THREE.InstancedMesh(own, material, matrices.length / 16);
      mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(matrices), 16);
      crowds.push(standing(mesh, look, reach, from));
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
      if (near.matrices.length) place(shape(`K_${name}`), lit, near, trim);
    }
    const car = { vertexShader: shaders.carVertex, fragmentShader: shaders.carFragment, uniforms: shared, side: THREE.DoubleSide };
    const still = new THREE.ShaderMaterial(car);
    const moving = new THREE.ShaderMaterial({ ...car, defines: { MOVING: "" } });
    for (const model of CARS) {
      CAR_STEPS.forEach((until, level) => {
        // Every car whose best model is this one or a finer one; the finer ones take over up close.
        const list: Placed = { matrices: [], looks: [] };
        const from: number[] = [];
        for (let best = 0; best <= level; best++) {
          const parked = plan.parked[`${model}${best}`];
          if (!parked) continue;
          list.matrices.push(...parked.matrices);
          list.looks.push(...parked.looks);
          for (let i = 0; i < parked.matrices.length; i += 16) from.push(best < level ? CAR_STEPS[level - 1] : 0);
        }
        if (from.length) place(shape(`${model}${level}`), still, list, () => until, new Float32Array(from));
      });
    }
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
      crowds.push(driving(mesh, () => REACH.traffic));
      group.add(mesh);
    }
    const post = new THREE.CylinderGeometry(0.05, 0.09, 7.4, 6).translate(0, 3.7, 0);
    post.setAttribute("color", new THREE.BufferAttribute(new Float32Array(post.getAttribute("position").count * 3).fill(0.13), 3));
    const spots: Placed = { matrices: [], looks: [] };
    for (let i = 0; i < plan.posts.length; i += 2) {
      spots.matrices.push(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, plan.posts[i], 0, plan.posts[i + 1], 1);
      spots.looks.push(0, 0, 0, 0);
    }
    place(post, lit, spots, () => REACH.posts);
    return { group, plan, crowds };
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

  // People and stalls are seen from the market and the hospital, and hidden or tiny from everywhere later.
  const crumbs = useMemo(() => ["People", "Small"].map((name) => landmarks?.getObjectByName(name)), [landmarks]);

  // Everything reaches the graphics card before the dive, a piece at a time.
  useEffect(() => {
    if (!landmarks || !city) return;
    let cancelled = false;
    const alive = () => !cancelled;
    const warm = async () => {
      // Shaders compile in the background first.
      await gl.compileAsync(scene, camera).catch(() => {});
      for (const part of [world.current, cover.current]) if (part && alive()) await warmPieces(gl, part, camera, alive);
      if (cancelled) return;
      onReady();
      await calm();
      setScenes((count) => Math.max(count, 1));
    };
    warm();
    return () => {
      cancelled = true;
    };
  }, [landmarks, city, gl, scene, camera, onReady]);

  useFrame((state, rawDelta) => {
    measureFrame(performance.now());
    const delta = Math.min(rawDelta, 0.05);
    // Until the room is ready the camera waits in the sky just before it.
    const goal = Math.min(progress.current ?? -2, scenes > 4 ? LAST_STOP : SEAM - 0.001);
    const before = eased.current;
    const at = before === null || Math.abs(goal - before) > 1.6 ? goal : THREE.MathUtils.damp(before, goal, 9, delta);
    eased.current = now.current = at;
    const p = pointer.current;
    p.ex = THREE.MathUtils.damp(p.ex, p.x, 2.6, delta);
    p.ey = THREE.MathUtils.damp(p.ey, p.y, 2.6, delta);
    const aspect = state.size.width / state.size.height;
    shared.uTime.value += delta;
    // Blue hour over the hill, and the sun is up by the time the camera is home.
    shared.uDawn.value = 0.55 * ease(8.15, 9, at) + 0.45 * ease(9.02, 9.8, at);
    sunAt(at, shared.uSun.value);

    // -1 the clouds begin to gather, -0.55 nothing else is visible, -0.1 they are gone.
    const fall = THREE.MathUtils.clamp((at + 1) / 0.92, 0, 1);
    clouds.uniforms.uFall.value = fall;
    clouds.uniforms.uAspect.value = aspect;
    if (cover.current) cover.current.visible = fall > 0 && fall < 1;
    const outdoors = at < SEAM;
    if (world.current) world.current.visible = fall > 0.44 && outdoors;
    if (beyond.current) beyond.current.visible = fall > 0.44;
    for (const crumb of crumbs) if (crumb) crumb.visible = at < 2.7;
    const lens = state.camera as THREE.PerspectiveCamera;
    if (outdoors) {
      const wide = isSide();
      travel(lens, -0.7 + ease(-0.7, 0.02, at) * 0.7 + Math.max(at, 0), aspect, p.ex, p.ey, wide, signal.current.aim * ease(8.8, 9, at) * (1 - ease(9, 9.2, at)));
      focus(lens, shot.current, wide, aspect, p.ex, p.ey, delta);
    } else {
      roomCamera(lens, at, state.size.width, state.size.height, p.ex, p.ey);
    }
    if (streets && world.current?.visible) {
      lens.updateMatrixWorld();
      view.frustum.setFromProjectionMatrix(view.matrix.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse));
      for (const crowd of streets.crowds) crowd.update(view.frustum, lens.position, shared.uTime.value);
    }
    if (city) (city.lights.material as THREE.ShaderMaterial).uniforms.uScale.value =
      (state.size.height * state.gl.getPixelRatio()) / 0.73;
  }, -1);

  const later = [
    <Metro key="metro" air={shared} now={now} onReady={loaded[0]} />,
    <Office key="office" air={shared} now={now} screen={screen} onReady={loaded[1]} />,
    <Hill key="hill" air={shared} now={now} signal={signal} onReady={loaded[2]} />,
    <HomeRoom key="room" air={shared} now={now} onReady={loaded[3]} />,
  ];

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
      <group ref={beyond}>
        {later.map((place, index) => (
          // Unseen until it is ready to be drawn without a pause.
          <group key={index} visible={scenes > index + 1} ref={(node) => { groups.current[index] = node; }}>
            <Suspense fallback={null}>{scenes > index ? place : null}</Suspense>
          </group>
        ))}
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
  const resolution = useResolution();

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let onScreen = false;
    const sync = () => setActive(onScreen && document.visibilityState === "visible");
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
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
      dpr={resolution}
      frameloop={active ? "always" : "never"}
      resize={{ scroll: false }}
      camera={{ position: [30, 420, 470], fov: 46, near: 0.8, far: 3200 }}
      gl={{ antialias: true, alpha: true, stencil: false, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        skipShaderLogs(gl);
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
