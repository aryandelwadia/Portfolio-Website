"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";
import { mapUrl } from "@/lib/phone";
import { measureFrame, useResolution } from "@/lib/resolution";
import { skipShaderLogs, uploadInStrips } from "@/components/three/prepare";
import { heroCodeLoaded, heroFileLoaded } from "@/lib/heroLoad";
import { coverFov, flightCurve, frameUpright, HOME_VIEW, v } from "@/components/three/room/flight";

/** Room is modelled and lit in Blender; its lighting is baked into the atlases. */
const BASE = "/models/room";
const ATLASES = ["a", "b", "c", "d", "rug-bed", "rug-read"] as const;
const NODE_BY_ATLAS: Record<(typeof ATLASES)[number], string> = {
  a: "Atlas_A",
  b: "Atlas_B",
  c: "Atlas_C",
  d: "Atlas_D",
  "rug-bed": "Rug_bed",
  "rug-read": "Rug_read",
};

/** Decodes away from the main thread, so the loading page keeps moving. */
class PictureLoader extends THREE.Loader<THREE.Texture> {
  load(url: string, onLoad: (map: THREE.Texture) => void, onProgress?: (event: ProgressEvent) => void, onError?: (error: unknown) => void) {
    const upright = url.includes("exterior");
    const loader = new THREE.ImageBitmapLoader(this.manager);
    loader.setOptions({ imageOrientation: upright ? "flipY" : "none", premultiplyAlpha: "none", colorSpaceConversion: "none" });
    loader.load(
      url,
      (image) => {
        const map = new THREE.Texture(image);
        map.flipY = false;
        map.colorSpace = THREE.SRGBColorSpace;
        map.generateMipmaps = !upright;
        if (upright) map.minFilter = THREE.LinearFilter;
        map.anisotropy = url.includes("/day-") ? 8 : 4;
        map.needsUpdate = true;
        onLoad(map);
      },
      onProgress,
      onError,
    );
  }
}

const DAY_URLS = ATLASES.map((name) => mapUrl(`${BASE}/day-${name}.webp`));
const VIEW_URLS = ["exterior", "screen-left", "screen-right"].map((name) => `${BASE}/${name}.webp`);

// Tell the loader about each file, and fetch them all at once instead of one group after another.
if (typeof window !== "undefined") {
  const manager = THREE.DefaultLoadingManager;
  const previous = manager.onProgress;
  manager.onProgress = (url, loaded, total) => {
    previous?.(url, loaded, total);
    heroFileLoaded(url);
  };
  heroCodeLoaded();
  useGLTF.preload(`${BASE}/room.glb`, `${BASE}/draco/`);
  useLoader.preload(PictureLoader, DAY_URLS);
  useLoader.preload(PictureLoader, VIEW_URLS);
}

export type RoomFocus = "desk" | "shelf" | null;
export type AnchorRef = React.RefObject<HTMLElement | null>;

const VIEWS = {
  home: HOME_VIEW,
  desk: { position: v(3.4, 4.22, 1.6), target: v(4.1, 6.15, 1.0), lens: 24, sway: 0.3 },
  shelf: { position: v(3.42, 3.42, 1.36), target: v(1.1, 5.72, 0.96), lens: 25, sway: 0.4 },
};

/** Where the "Explore the room" button floats: in front of the window. */
const EXPLORE_ANCHOR = v(2.0, 6.0, 1.62);

const STAR_COUNT = 2400;

/** Stars ahead of the final camera; spread in depth so they drift past at different speeds. */
function starGeometry() {
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const position = new Float32Array(STAR_COUNT * 3);
  const size = new Float32Array(STAR_COUNT);
  for (let i = 0; i < STAR_COUNT; i++) {
    const az = THREE.MathUtils.degToRad(125 + (random() - 0.5) * 120);
    const el = THREE.MathUtils.degToRad(35 + (random() - 0.5) * 80);
    const distance = 9 + 24 * Math.sqrt(random());
    position[i * 3] = -0.6 + Math.cos(el) * Math.cos(az) * distance;
    position[i * 3 + 1] = 4 + Math.sin(el) * distance;
    position[i * 3 + 2] = -10 - Math.cos(el) * Math.sin(az) * distance;
    size[i] = 1 + 3.6 * Math.pow(random(), 5);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  return geometry;
}

const starVertex = /* glsl */ `
  attribute float aSize;
  uniform float uPixelRatio;
  varying float vSize;
  void main() {
    vSize = aSize;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (aSize + 1.4) * uPixelRatio;
  }
`;

const starFragment = /* glsl */ `
  uniform float uOpacity;
  varying float vSize;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.08, d) * min(1.0, 0.42 + 0.3 * vSize);
    gl_FragColor = vec4(mix(vec3(0.78, 0.87, 1.0), vec3(1.0, 0.95, 0.88), fract(vSize * 7.3)), a * uOpacity);
  }
`;

const bakedVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const bakedFragment = /* glsl */ `
  uniform sampler2D uDay;
  uniform sampler2D uNight;
  uniform float uMix;
  varying vec2 vUv;
  void main() {
    vec4 day = texture2D(uDay, vUv);
    vec3 color = uMix > 0.001 ? mix(day.rgb, texture2D(uNight, vUv).rgb, uMix) : day.rgb;
    gl_FragColor = vec4(color, day.a);
    #include <colorspace_fragment>
  }
`;

const worldVertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/** The exterior photo covers 64 x 70 degrees, centred on azimuth 125, elevation -5. */
const exteriorLookup = /* glsl */ `
  uniform sampler2D uExterior;
  vec3 exterior(vec3 dir) {
    float az = degrees(atan(-dir.z, dir.x));
    float el = degrees(asin(clamp(dir.y, -1.0, 1.0)));
    vec2 st = vec2(0.5 + (125.0 - az) / 64.0, (el + 40.0) / 70.0);
    st.x = 1.0 - abs(1.0 - abs(st.x)); // mirror past the edges of the photo
    return texture2D(uExterior, clamp(st, 0.002, 0.998)).rgb * 0.88;
  }
`;

const skyFragment = /* glsl */ `
  uniform float uSpace;
  varying vec3 vWorld;
  ${exteriorLookup}
  void main() {
    vec3 dir = normalize(vWorld - cameraPosition);
    float el = degrees(asin(clamp(dir.y, -1.0, 1.0)));
    // Leaving the city: it sinks away and the sky darkens from the top down.
    float fall = radians(uSpace * 22.0);
    vec3 seen = normalize(vec3(dir.x, dir.y + tan(fall) * length(dir.xz), dir.z));
    float dark = smoothstep(0.0, 1.0, uSpace * 1.6 - 0.6 * (1.0 - smoothstep(-25.0, 28.0, el)));
    vec3 color = exterior(seen);
    color = mix(color, vec3(0.004, 0.013, 0.045), dark) * (1.0 - smoothstep(0.6, 1.0, uSpace));
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const rainFragment = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  varying vec2 vUv;
  ${exteriorLookup}

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  // xy: lens offset, z: coverage
  vec3 beads(vec2 p, float cells) {
    vec2 g = p * cells;
    vec2 id = floor(g);
    float n = hash(id);
    vec2 centre = 0.25 + 0.5 * vec2(hash(id + 7.1), hash(id + 3.7));
    vec2 d = fract(g) - centre;
    float life = fract(n * 11.0 + uTime * 0.035 * (0.4 + n));
    float r = mix(0.05, 0.22, n * n) * smoothstep(0.0, 0.12, life) * smoothstep(1.0, 0.75, life);
    float m = step(0.45, hash(id + 1.3)) * smoothstep(r, r * 0.55, length(d));
    return vec3(d / max(r, 0.01), m);
  }

  vec3 runners(vec2 p) {
    vec2 g = p * vec2(9.0, 0.75);
    float col = floor(g.x);
    float n = hash(vec2(col, 2.0));
    float y = g.y + uTime * (0.05 + 0.10 * n) + n * 10.0;
    vec2 id = vec2(col, floor(y));
    float on = step(0.55, hash(id + 5.0));
    float x = fract(g.x) - 0.5 + 0.10 * sin(p.y * 19.0 + n * 40.0) * 0.6;
    float t = fract(y);
    vec2 d = vec2(x / 9.0, (t - 0.18) / 0.75);
    float r = 0.0075;
    float head = smoothstep(r, r * 0.5, length(d * vec2(1.0, 0.7)));
    float trail = smoothstep(0.0028, 0.0012, abs(d.x)) * smoothstep(0.18, 0.22, t) * smoothstep(0.85, 0.25, t);
    trail *= step(0.42, fract(p.y * 46.0 + n)) * 0.7;
    return vec3(d / r, max(head, trail) * on);
  }

  void main() {
    vec2 p = vUv * vec2(2.4, 2.49);
    float px = max(length(fwidth(p)) * 0.7, 0.00001);
    vec3 a = beads(p, 34.0);
    vec3 b = beads(p + 4.7, 17.0);
    vec3 c = runners(p);
    // Fade drops that would be smaller than a pixel, otherwise they sparkle.
    a.z *= smoothstep(0.9, 2.6, 0.0042 / px);
    b.z *= smoothstep(0.9, 2.6, 0.0084 / px);
    c.z *= mix(0.3, 1.0, smoothstep(0.9, 2.6, 0.0075 / px));
    vec3 drop = c.z > 0.05 ? c : (b.z > a.z ? b : a);
    if (drop.z < 0.02) discard;
    vec3 dir = normalize(vWorld - cameraPosition);
    dir = normalize(dir - vec3(drop.x, drop.y, 0.0) * 0.16);
    vec3 color = exterior(dir) * 1.15;
    color += vec3(0.75, 0.62, 0.45) * smoothstep(0.55, 0.0, length(drop.xy - vec2(-0.35, 0.4))) * 0.16;
    gl_FragColor = vec4(color, drop.z * 0.85);
    #include <colorspace_fragment>
  }
`;

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const weekday = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  weekday: "long",
});

function prepare(texture: THREE.Texture, anisotropy: number) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

/** Drawn slightly in front of the panel so the two never flicker. */
function screenMaterial(map: THREE.Texture) {
  return new THREE.MeshBasicMaterial({
    map,
    toneMapped: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -40,
  });
}

/** Right-hand monitor: the wallpaper with the current time in India. */
function useClockTexture(image: CanvasImageSource) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 576;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.flipY = false;
    return map;
  }, []);

  useEffect(() => {
    const canvas = texture.image as HTMLCanvasElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let last = "";
    const draw = () => {
      const now = new Date();
      const time = clock.format(now);
      if (time === last) return;
      last = time;
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      ctx.textAlign = "right";
      ctx.fillStyle = "#e8e0d0";
      ctx.font = "300 88px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(time, 962, 124);
      ctx.fillStyle = "#beb9b0";
      ctx.font = "400 24px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(`${weekday.format(now)}, India`, 958, 164);
      texture.needsUpdate = true;
    };
    draw();
    const id = window.setInterval(draw, 1000);
    return () => window.clearInterval(id);
  }, [image, texture]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

type RoomProps = {
  focus: RoomFocus;
  lampsOn: boolean;
  anchor: AnchorRef;
  onReady: () => void;
  flight: React.RefObject<number>;
};

function Room({ focus, lampsOn, anchor, onReady, flight }: RoomProps) {
  const gl = useThree((state) => state.gl);
  const scene3d = useThree((state) => state.scene);
  const camera3d = useThree((state) => state.camera);
  const { scene } = useGLTF(`${BASE}/room.glb`, `${BASE}/draco/`);
  const day = useLoader(PictureLoader, DAY_URLS);
  const [exterior, screenLeft, screenRight] = useLoader(PictureLoader, VIEW_URLS);
  const entered = usePortfolioReady();
  const clockTexture = useClockTexture(screenRight.image as CanvasImageSource);

  const settled = useRef(false);
  const nightLoaded = useRef(false);
  const lampTarget = useRef(0);
  const mix = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const eased = useRef({ x: 0, y: 0 });
  const look = useRef(VIEWS.home.target.clone());
  const base = useRef(VIEWS.home.position.clone());
  const lens = useRef(VIEWS.home.lens);
  /** 1 while the camera rests in the opening view. */
  const resting = useRef(1);
  const frames = useRef(0);
  const travel = useRef(0);
  const loadNight = useRef<(() => void) | null>(null);
  const scratch = useMemo(() => ({
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      c: new THREE.Vector3(),
      d: new THREE.Vector3(),
    }), []);

  const roomRef = useRef<THREE.Group>(null);
  const starsRef = useRef<THREE.Points>(null);

  const { baked, sky, rain, stars, starPoints } = useMemo(() => {
    const bakedMaterials = ATLASES.map((name, index) => {
      const map = day[index];
      return new THREE.ShaderMaterial({
        vertexShader: bakedVertex,
        fragmentShader: bakedFragment,
        uniforms: { uDay: { value: map }, uNight: { value: map }, uMix: { value: 0 } },
        side: THREE.DoubleSide,
        transparent: name.startsWith("rug"),
        depthWrite: !name.startsWith("rug"),
      });
    });
    return {
      baked: bakedMaterials,
      sky: new THREE.ShaderMaterial({
        vertexShader: worldVertex,
        fragmentShader: skyFragment,
        uniforms: { uExterior: { value: exterior }, uSpace: { value: 0 } },
        side: THREE.BackSide,
        depthWrite: false,
      }),
      starPoints: starGeometry(),
      stars: new THREE.ShaderMaterial({
        vertexShader: starVertex,
        fragmentShader: starFragment,
        uniforms: { uOpacity: { value: 0 }, uPixelRatio: { value: 1 } },
        transparent: true,
        depthWrite: false,
      }),
      rain: new THREE.ShaderMaterial({
        vertexShader: worldVertex,
        fragmentShader: rainFragment,
        uniforms: { uExterior: { value: exterior }, uTime: { value: 0 } },
        transparent: true,
        depthWrite: false,
      }),
    };
  }, [day, exterior]);

  const room = useMemo(() => {
    const copy = scene.clone(true);
    const assign = (name: string, material: THREE.Material) => {
      const node = copy.getObjectByName(name);
      node?.traverse((child) => {
        if (child instanceof THREE.Mesh) child.material = material;
      });
    };
    ATLASES.forEach((name, index) => assign(NODE_BY_ATLAS[name], baked[index]));
    assign("Screen_L", screenMaterial(screenLeft));
    assign("Screen_R", screenMaterial(clockTexture));
    // The simplified monitor bodies are slightly flatter than the real curve.
    for (const name of ["Screen_L", "Screen_R"]) {
      const node = copy.getObjectByName(name);
      if (node) node.position.z += 0.012;
    }
    return copy;
  }, [scene, baked, screenLeft, clockTexture]);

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

  // The lamps-off lighting follows shortly after the room, ready for the flight.
  useEffect(() => {
    lampTarget.current = lampsOn ? 0 : 1;
    if (!lampsOn) loadNight.current?.();
  }, [lampsOn]);

  useEffect(() => {
    let cancelled = false;
    let started = false;
    // Decoded off the main thread and uploaded one by one, so nothing stutters.
    const loader = new THREE.ImageBitmapLoader();
    loader.setOptions({ premultiplyAlpha: "none", colorSpaceConversion: "none" });
    const load = async () => {
      if (started) return;
      started = true;
      try {
        const images = await Promise.all(
          ATLASES.map((name) => loader.loadAsync(mapUrl(`${BASE}/night-${name}.webp`))),
        );
        for (const [index, image] of images.entries()) {
          if (cancelled) return;
          const map = prepare(new THREE.Texture(image), 4);
          await uploadInStrips(gl, map, () => !cancelled);
          if (cancelled) return;
          baked[index].uniforms.uNight.value = map;
        }
        nightLoaded.current = !cancelled;
      } catch {
        // Offline or blocked: the room simply stays lit.
      }
    };
    loadNight.current = load;
    if (lampTarget.current === 1) load();
    return () => {
      cancelled = true;
    };
  }, [baked, gl]);

  // Prepare the flight once the headline has settled, so the reveal stays smooth.
  useEffect(() => {
    if (!entered) return;
    const warmUp = window.setTimeout(() => {
      gl.compileAsync(scene3d, camera3d).catch(() => {});
      loadNight.current?.();
      settled.current = true;
    }, 1800);
    return () => window.clearTimeout(warmUp);
  }, [entered, gl, scene3d, camera3d]);

  useFrame((state, rawDelta) => {
    // Loading and the first moments after it say nothing about how fast the scene runs.
    if (settled.current) measureFrame(performance.now());
    const delta = Math.min(rawDelta, 0.05);
    const damp = THREE.MathUtils.damp;
    const view = VIEWS[focus ?? "home"];
    const camera = state.camera as THREE.PerspectiveCamera;

    eased.current.x = damp(eased.current.x, pointer.current.x, 2.6, delta);
    eased.current.y = damp(eased.current.y, pointer.current.y, 2.6, delta);
    for (const axis of ["x", "y", "z"] as const) {
      base.current[axis] = damp(base.current[axis], view.position[axis], 2.4, delta);
      look.current[axis] = damp(look.current[axis], view.target[axis], 2.8, delta);
    }
    lens.current = damp(lens.current, view.lens, 2.4, delta);

    // Scroll takes over from the resting view as soon as the flight starts.
    travel.current = damp(travel.current, flight.current ?? 0, 9, delta);
    const q = Math.min(travel.current, 1.7);
    const flying = THREE.MathUtils.smoothstep(q, 0, 0.12);
    const space = THREE.MathUtils.smoothstep(q, 0.7, 1.1);
    if (q > 0.02) loadNight.current?.();

    // The home camera stands beside a wall, so it has more room to drift left than right.
    const { x, y } = eased.current;
    const drift = (x < 0 ? x * 0.42 : x * 0.08) * view.sway;
    scratch.a.set(base.current.x + drift, base.current.y - y * 0.16 * view.sway, base.current.z);
    camera.position.copy(scratch.a);
    scratch.b.copy(look.current);
    scratch.b.x += x * 0.22 * view.sway;
    scratch.b.y -= y * 0.08 * view.sway;
    let focal = lens.current;
    if (flying > 0) {
      const row = flightCurve.evaluate(q) as unknown as ArrayLike<number>;
      const az = THREE.MathUtils.degToRad(row[3] - x * 1.5);
      const el = THREE.MathUtils.degToRad(row[4] - y);
      scratch.c.set(row[0], row[2], -row[1]);
      const reach = scratch.a.distanceTo(scratch.b);
      scratch.d
        .set(Math.cos(el) * Math.cos(az), Math.sin(el), -Math.cos(el) * Math.sin(az))
        .multiplyScalar(reach)
        .add(scratch.c);
      camera.position.lerp(scratch.c, flying);
      scratch.b.lerp(scratch.d, flying);
      focal += (row[5] - focal) * flying;
    }
    camera.lookAt(scratch.b);
    const fov = coverFov(focal, state.size.width / state.size.height);
    if (Math.abs(camera.fov - fov) > 0.001) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    resting.current = damp(resting.current, focus ? 0 : 1, 2.4, delta);
    frameUpright(camera, state.size.width, state.size.height, resting.current * (1 - THREE.MathUtils.smoothstep(q, 0, 0.35)));
    camera.updateMatrixWorld();

    const goal = nightLoaded.current
      ? Math.max(lampTarget.current, THREE.MathUtils.smoothstep(q, 0.22, 0.55))
      : 0;
    mix.current = damp(mix.current, goal, 5, delta);
    baked.forEach((material) => {
      material.uniforms.uMix.value = mix.current;
    });
    rain.uniforms.uTime.value += delta;
    sky.uniforms.uSpace.value = space;
    stars.uniforms.uOpacity.value = THREE.MathUtils.smoothstep(space, 0.3, 0.9);
    stars.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    if (starsRef.current) starsRef.current.visible = space > 0;
    if (roomRef.current) roomRef.current.visible = q < 0.98;

    const button = anchor.current;
    if (button) {
      scratch.a.copy(EXPLORE_ANCHOR).project(camera);
      // Keep the centred label fully inside the frame on narrower windows
      const left = THREE.MathUtils.clamp(
        (scratch.a.x * 0.5 + 0.5) * state.size.width,
        104,
        state.size.width - 104,
      );
      const top = (-scratch.a.y * 0.5 + 0.5) * state.size.height;
      button.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
      button.style.opacity = String(1 - THREE.MathUtils.smoothstep(q, 0.01, 0.1));
      button.style.visibility = q > 0.1 ? "hidden" : "visible";
    }

    if (frames.current < 3 && ++frames.current === 3) onReady();
  });

  return (
    <>
      <group ref={roomRef}>
        <primitive object={room} />
        <mesh material={rain} position={[1.6, 1.305, -6.52]} renderOrder={2}>
          <planeGeometry args={[2.4, 2.49]} />
        </mesh>
      </group>
      <points
        ref={starsRef}
        geometry={starPoints}
        material={stars}
        frustumCulled={false}
        renderOrder={3}
        visible={false}
      />
      {/* After the walls, which hide most of it. */}
      <mesh material={sky} position={[1.6, 1.4, -6.5]} renderOrder={0.5}>
        <sphereGeometry args={[40, 32, 20]} />
      </mesh>
    </>
  );
}

/** Hands the pictures to the graphics card in small pieces, then brings in the room. */
function RoomWhenReady(props: RoomProps) {
  const gl = useThree((state) => state.gl);
  const day = useLoader(PictureLoader, DAY_URLS);
  const views = useLoader(PictureLoader, VIEW_URLS);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const upload = async () => {
      for (const map of [...day, ...views]) await uploadInStrips(gl, map, () => !cancelled);
      if (!cancelled) setReady(true);
    };
    upload();
    return () => {
      cancelled = true;
    };
  }, [gl, day, views]);
  return ready ? <Room {...props} /> : null;
}

type HeroRoomSceneProps = RoomProps & {
  active: boolean;
  onLost: () => void;
};

export default function HeroRoomScene({ active, onLost, ...room }: HeroRoomSceneProps) {
  const resolution = useResolution();
  const watchContext = useCallback(
    ({ gl }: { gl: THREE.WebGLRenderer }) => {
      skipShaderLogs(gl);
      gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
    },
    [onLost],
  );

  return (
    <Canvas
      flat
      dpr={resolution}
      resize={{ scroll: false }}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      camera={{ near: 0.05, far: 60, position: VIEWS.home.position.toArray() }}
      onCreated={watchContext}
    >
      <Suspense fallback={null}>
        <RoomWhenReady {...room} />
      </Suspense>
    </Canvas>
  );
}
