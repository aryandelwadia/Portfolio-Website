"use client";

import { useEffect, useMemo, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { air as airChunk, worldVertex } from "@/components/three/city/shaders";
import { LAST_STOP, SEAM } from "@/components/three/city/route";
import { baked, DRACO, geometryOf, HOME, HOME_VERSION, loadHomeMap, type Air, type Now } from "@/components/three/home/shared";
import { coverFov, FLIGHT_END, flightCurve, frameUpright, HOME_VIEW, v } from "@/components/three/room/flight";

const ATLASES = { Atlas_A: "dawn-a", Atlas_B: "dawn-b", Atlas_C: "dawn-c", Atlas_D: "dawn-d" } as const;
const RUGS = { Rug_bed: "dawn-rug-bed", Rug_read: "dawn-rug-read" } as const;
const SCREENS = { Screen_L: "screen-left", Screen_R: "screen-right" } as const;
/** On the shelf over the desk, between the books and the plant. */
export const ROUTER = v(3.8, 6.225, 1.7715);

const smooth = THREE.MathUtils.smoothstep;
const reach = HOME_VIEW.position.distanceTo(HOME_VIEW.target);
const spot = new THREE.Vector3();
const aim = new THREE.Vector3();

/** Position along the hero's flight for the last stretch of the page: open sky, then backwards into the room. */
const flightAt = (at: number) => FLIGHT_END * (1 - THREE.MathUtils.clamp((at - SEAM) / (LAST_STOP - SEAM), 0, 1));

/** The hero's camera, travelled in reverse; it comes to rest exactly where the page began. */
export function roomCamera(camera: THREE.PerspectiveCamera, at: number, width: number, height: number, x: number, y: number) {
  const q = flightAt(at);
  const row = flightCurve.evaluate(q) as unknown as ArrayLike<number>;
  const inside = 1 - smooth(q, 0, 0.35);
  const heading = THREE.MathUtils.degToRad(row[3] - x * 1.5 * (1 - inside));
  const tilt = THREE.MathUtils.degToRad(row[4] - y * (1 - inside));
  spot.set(row[0] + (x < 0 ? x * 0.42 : x * 0.08) * inside, row[2] - y * 0.16 * inside, -row[1]);
  aim
    .set(Math.cos(tilt) * Math.cos(heading), Math.sin(tilt), -Math.cos(tilt) * Math.sin(heading))
    .multiplyScalar(reach)
    .add(spot);
  aim.x += (x * 0.22 - (x < 0 ? x * 0.42 : x * 0.08)) * inside;
  aim.y += y * 0.08 * inside;
  camera.position.copy(spot);
  camera.lookAt(aim);
  camera.near = 0.05;
  camera.fov = coverFov(row[5], width / height);
  camera.updateProjectionMatrix();
  frameUpright(camera, width, height, inside);
}

/** The street outside at sunrise covers 64 x 70 degrees, centred on heading 125, 5 degrees down. */
const outsideFragment = /* glsl */ `
  uniform sampler2D uExterior;
  uniform float uSpace;
  varying vec3 vWorld;
  ${airChunk}
  vec3 street(vec3 dir) {
    float az = degrees(atan(-dir.z, dir.x));
    float el = degrees(asin(clamp(dir.y, -1.0, 1.0)));
    vec2 st = vec2(0.5 + (125.0 - az) / 64.0, (el + 40.0) / 70.0);
    st.x = 1.0 - abs(1.0 - abs(st.x));
    return texture2D(uExterior, clamp(vec2(st.x, 1.0 - st.y), 0.002, 0.998)).rgb;
  }
  void main() {
    vec3 dir = normalize(vWorld - cameraPosition);
    float el = degrees(asin(clamp(dir.y, -1.0, 1.0)));
    float fall = radians(uSpace * 22.0);
    vec3 seen = normalize(vec3(dir.x, dir.y + tan(fall) * length(dir.xz), dir.z));
    float open_ = max(smoothstep(0.0, 1.0, uSpace * 1.6 - 0.6 * (1.0 - smoothstep(-25.0, 28.0, el))), smoothstep(20.0, 27.0, el));
    vec3 color = mix(street(seen), skyWithClouds(dir), open_);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * The baked floor is matte, but polished boards mirror a bright window. For every point of the floor
 * this follows the reflected ray back to the window and lets it glint there.
 */
const sheenFragment = /* glsl */ `
  uniform float uStrength;
  varying vec3 vWorld;
  ${airChunk}
  float within(float value, float low, float high, float soft) {
    return smoothstep(low - soft, low + soft, value) * smoothstep(high + soft, high - soft, value);
  }
  void main() {
    vec3 view = normalize(vWorld - cameraPosition);
    vec3 ray = vec3(view.x, -view.y, view.z);
    if (ray.z > -0.02) discard;
    // Boards run towards the window and scatter the light a little, each in its own way.
    float board = steady(vec2(floor(vWorld.x / 0.19), 3.0));
    float grainy = drift(vWorld.xz * vec2(46.0, 2.2) + board * 20.0) - 0.5;
    float far = (-6.52 - vWorld.z) / ray.z;
    vec2 hit = (vWorld + ray * far).xy;
    hit.x += (board - 0.5) * 0.10 + grainy * 0.16 * min(far, 2.0);
    float soft = 0.04 + far * 0.055;
    float pane = within(hit.x, 0.4, 2.8, soft) * within(hit.y, 0.06, 2.55, soft * 2.2);
    pane *= 1.0 - 0.75 * (within(hit.x, 1.17, 1.23, soft * 0.7) + within(hit.x, 1.97, 2.03, soft * 0.7));
    float fresnel = 0.05 + 0.95 * pow(1.0 - abs(view.y), 4.0);
    // The rugs stay matte.
    float rugs = max(within(vWorld.x, 0.95, 3.15, 0.03) * within(-vWorld.z, 1.75, 4.45, 0.03), within(vWorld.x, 0.65, 2.40, 0.03) * within(-vWorld.z, 4.60, 6.35, 0.03));
    vec3 light = mix(vec3(0.95, 0.62, 0.36), vec3(0.62, 0.66, 0.80), smoothstep(0.7, 2.2, hit.y));
    float a = pane * fresnel * (0.75 + 0.5 * board + grainy * 0.5) * (1.0 - rugs) * uStrength;
    gl_FragColor = vec4(light * a, 1.0);
  }
`;

const DUST = 150;
const dustVertex = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixels;
  varying float vShine;
  void main() {
    vec3 p = position + 0.16 * sin(uTime * vec3(0.13, 0.09, 0.11) * (0.6 + aSeed) + aSeed * 60.0);
    p.y = mod(p.y - uTime * 0.006 * (0.4 + aSeed), 2.2);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    // Only specks inside the slanting sunbeam shine.
    float along = (6.4 + p.z) * 0.52;
    float beam = smoothstep(0.9, 0.25, abs(p.x - 2.2 - along * 0.9)) * smoothstep(0.1, 0.5, 2.3 - p.y - (6.4 + p.z) * 0.32);
    vShine = beam * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (0.5 + aSeed) + aSeed * 90.0), 3.0));
    gl_PointSize = (1.2 + 1.6 * aSeed) * uPixels * clamp(2.6 / -view.z, 0.6, 2.2);
    gl_Position = projectionMatrix * view;
  }
`;
const dustFragment = /* glsl */ `
  varying float vShine;
  void main() {
    float a = smoothstep(0.5, 0.05, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(1.0, 0.86, 0.66, a * vShine * 0.75);
  }
`;

type HomeRoomProps = { air: Air; now: Now; onReady: () => void };

/** The room from the first screen again, now with the sun coming in. */
export function HomeRoom({ air, now, onReady }: HomeRoomProps) {
  const { gl } = useThree();
  const { scene } = useGLTF("/models/room/room.glb", DRACO);
  const { scene: router } = useGLTF(`${HOME}/router.glb${HOME_VERSION}`, DRACO);
  const [maps, setMaps] = useState<Record<string, THREE.Texture> | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const loaded: Record<string, THREE.Texture> = {};
      for (const name of [...Object.values(ATLASES), ...Object.values(RUGS), "exterior-dawn"]) loaded[name] = await loadHomeMap(gl, name);
      const loader = new THREE.TextureLoader();
      for (const name of Object.values(SCREENS)) {
        const map = await loader.loadAsync(`/models/room/${name}.webp`);
        map.flipY = false;
        map.colorSpace = THREE.SRGBColorSpace;
        loaded[name] = map;
      }
      if (!cancelled) setMaps(loaded);
    };
    load().catch((error) => console.warn("The morning room could not be loaded", error));
    return () => {
      cancelled = true;
    };
  }, [gl]);

  const model = useMemo(() => {
    if (!maps) return null;
    const root = new THREE.Group();
    /** Eyes that have just come in from the sunrise. */
    const exposure = { value: 1.3 };
    const add = (geometry: THREE.BufferGeometry, material: THREE.Material, order = 0) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.renderOrder = order;
      root.add(mesh);
      return mesh;
    };
    for (const [node, map] of Object.entries(ATLASES)) add(geometryOf(scene, node), baked(air, { map: maps[map], dawn: true, gain: exposure }));
    for (const [node, map] of Object.entries(RUGS)) {
      add(geometryOf(scene, node), new THREE.MeshBasicMaterial({ map: maps[map], color: new THREE.Color(1.3, 1.3, 1.3), transparent: true, depthWrite: false, side: THREE.DoubleSide }), 1);
    }
    for (const [node, map] of Object.entries(SCREENS)) {
      add(
        geometryOf(scene, node),
        new THREE.MeshBasicMaterial({ map: maps[map], color: "#8f949c", side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -40 }),
      ).position.z += 0.012;
    }
    const lit = baked(air, { dawn: true });
    const good = { value: 1 };
    const bad = { value: 1 };
    add(geometryOf(router, "Router"), lit).position.copy(ROUTER);
    add(geometryOf(router, "RouterLeds"), baked(air, { dawn: true, gain: good })).position.copy(ROUTER);
    add(geometryOf(router, "RouterBad"), baked(air, { dawn: true, gain: bad })).position.copy(ROUTER);

    const outside = new THREE.ShaderMaterial({
      vertexShader: worldVertex,
      fragmentShader: outsideFragment,
      uniforms: { ...air, uExterior: { value: maps["exterior-dawn"] }, uSpace: { value: 0 } },
      side: THREE.BackSide,
      depthWrite: false,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(40, 48, 32), outside);
    sky.position.set(1.6, 1.4, -6.5);
    // After the walls, which hide most of it.
    sky.renderOrder = 0.5;

    const sheen = add(
      new THREE.PlaneGeometry(5.2, 6.5).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        vertexShader: worldVertex,
        fragmentShader: sheenFragment,
        uniforms: { ...air, uStrength: { value: 0.85 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
      2,
    );
    sheen.position.set(2.6, 0.003, -3.25);

    let seed = 5;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const position = new Float32Array(DUST * 3);
    const seeds = new Float32Array(DUST);
    for (let i = 0; i < DUST; i++) {
      position.set([1 + random() * 4, random() * 2.2, -1 - random() * 5.2], i * 3);
      seeds[i] = random();
    }
    const specks = new THREE.BufferGeometry();
    specks.setAttribute("position", new THREE.BufferAttribute(position, 3));
    specks.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const dust = new THREE.Points(
      specks,
      new THREE.ShaderMaterial({
        vertexShader: dustVertex,
        fragmentShader: dustFragment,
        uniforms: { uTime: air.uTime, uPixels: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    dust.frustumCulled = false;
    dust.renderOrder = 3;
    root.add(dust);
    return { root, sky, outside, good, bad, dust };
  }, [maps, scene, router, air]);

  useEffect(() => {
    if (model) onReady();
  }, [model, onReady]);

  useFrame((state) => {
    if (!model) return;
    const at = now.current;
    const here = at >= SEAM;
    const q = flightAt(at);
    model.sky.visible = here;
    model.root.visible = here && q < 1.25;
    if (!here) return;
    model.outside.uniforms.uSpace.value = smooth(q, 0.7, 1.1);
    const time = air.uTime.value;
    model.good.value = 0.45 + 0.75 * Math.abs(Math.sin(time * 11) * Math.sin(time * 3.7));
    model.bad.value = Math.sin(time * 5.2) > 0 ? 1.4 : 0.1;
    (model.dust.material as THREE.ShaderMaterial).uniforms.uPixels.value = state.gl.getPixelRatio();
  });

  return model ? (
    <>
      <primitive object={model.sky} />
      <primitive object={model.root} />
    </>
  ) : null;
}
