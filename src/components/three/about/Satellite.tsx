"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { isSide } from "@/lib/screen";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { calm } from "@/lib/calm";
import { drawUnseen, uploadInStrips } from "@/components/three/prepare";
import { EARTH_FRAME, placeEarth } from "@/components/three/about/Earth";
import {
  ASSET_VERSION,
  diving,
  ease,
  loadMap,
  stage,
  type AboutProgress,
  upright,
} from "@/components/three/about/shared";

const BASE = "/models/satellite";
const DRACO = "/models/room/draco/";

/** Each block, how far it moves out in the exploded view, and its share of the dots. */
const PARTS = {
  Body: { out: [0, 0, 0], dots: 2600 },
  PanelL: { out: [-0.5, 0, 0], dots: 2300 },
  PanelR: { out: [0.5, 0, 0], dots: 2300 },
  Dish: { out: [0, -0.35, 1.05], dots: 1300 },
  Engine: { out: [0, 1.0, 0], dots: 700 },
  Payload: { out: [0, -1.0, -0.1], dots: 800 },
} as const satisfies Record<string, { out: readonly [number, number, number]; dots: number }>;
type PartName = keyof typeof PARTS;
const PART_NAMES = Object.keys(PARTS) as PartName[];

/** Half the wingspan: the build sweep travels from one wing tip to the other. */
const SPAN = 4.55;

/** The sun sits up and to the left, so the body and dish throw shadows across the frame. */
const SUN_OFFSET = new THREE.Vector3(-8, 6.5, 6);

const dotVertex = /* glsl */ `
  attribute vec3 aScatter;
  attribute float aSeed;
  uniform float uGather;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vSeed;
  void main() {
    float t = smoothstep(aSeed * 0.45, 0.55 + aSeed * 0.45, uGather);
    vec3 loose = aScatter + 0.16 * sin(uTime * vec3(0.5, 0.62, 0.43) + aSeed * 40.0);
    vec3 p = mix(loose, position, t);
    // Swirl a little on the way in instead of travelling in straight lines.
    float angle = (1.0 - t) * 1.4 * t;
    p.xz = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * p.xz;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.3 + 1.5 * aSeed * aSeed) * uPixelRatio * (10.0 / -mv.z);
    vSeed = aSeed;
  }
`;
const dotFragment = /* glsl */ `
  uniform float uOpacity;
  varying float vSeed;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    vec3 color = mix(vec3(0.38, 0.65, 1.0), vec3(1.0), step(0.86, vSeed));
    gl_FragColor = vec4(color, smoothstep(0.5, 0.15, d) * uOpacity * (0.45 + 0.55 * vSeed));
  }
`;

const lineVertex = /* glsl */ `
  attribute float aSeed;
  varying float vX;
  varying float vSeed;
  void main() {
    vX = position.x;
    vSeed = aSeed;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const lineFragment = /* glsl */ `
  uniform float uDraw;
  uniform float uReveal;
  uniform float uOpacity;
  varying float vX;
  varying float vSeed;
  void main() {
    if (vX < uReveal) discard;
    float on = smoothstep(vSeed, vSeed + 0.12, uDraw * 1.12);
    gl_FragColor = vec4(0.45, 0.70, 1.0, on * uOpacity);
  }
`;

type Uniforms = Record<string, { value: number }>;

/** Shows the finished surface only behind the sweep, with a bright line at its edge. */
function withReveal<T extends THREE.Material>(material: T, reveal: { value: number }) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uReveal = reveal;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vSweep;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSweep = position.x;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vSweep;\nuniform float uReveal;")
      .replace(
        "#include <clipping_planes_fragment>",
        "#include <clipping_planes_fragment>\nif (vSweep > uReveal) discard;",
      )
      .replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(0.30, 0.62, 1.0) * 5.0 * smoothstep(0.10, 0.0, uReveal - vSweep);",
      );
  };
  return material;
}

function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

type Textures = Record<"cells" | "tilt" | "foil", THREE.Texture>;

/** Soft or thin parts whose creases would only clutter the wireframe. */
const NOT_IN_WIREFRAME = ["Foil", "Silver", "Kapton", "Wire"];

/** The satellite as points, as a wireframe and as finished parts. */
async function buildModel(scene: THREE.Object3D, textures: Textures, alive: () => boolean) {
  const reveal = { value: -SPAN };
  /** Crumpled thermal blanket film. */
  const film = (color: string, roughness: number, metalness: number, crease: number) =>
    withReveal(
      new THREE.MeshStandardMaterial({
        color,
        metalness,
        roughness,
        normalMap: textures.foil,
        normalScale: new THREE.Vector2(crease, crease),
      }),
      reveal,
    );
  const plain = (color: string, metalness: number, roughness: number) =>
    withReveal(new THREE.MeshStandardMaterial({ color, metalness, roughness }), reveal);
  const solid = {
    Foil: film("#e9a93f", 0.34, 1, 0.3),
    Silver: film("#d3d6dc", 0.32, 1, 0.3),
    Kapton: film("#1d1c1f", 0.38, 0.5, 0.35),
    Cell: withReveal(
      new THREE.MeshPhysicalMaterial({
        map: textures.cells,
        normalMap: textures.tilt,
        normalScale: new THREE.Vector2(0.45, 0.45),
        metalness: 0.3,
        roughness: 0.28,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        clearcoatNormalMap: textures.tilt,
        clearcoatNormalScale: new THREE.Vector2(0.35, 0.35),
      }),
      reveal,
    ),
    Frame: plain("#d9dbdf", 0.9, 0.38),
    White: plain("#d2d1cc", 0, 0.5),
    Dark: plain("#1c1d21", 0.4, 0.42),
    Lens: plain("#0a1024", 0.3, 0.03),
    Bell: plain("#8a7f78", 1, 0.3),
    Wire: plain("#b9b3a4", 0, 0.55),
  };
  for (const [name, material] of Object.entries(solid)) {
    material.side = THREE.DoubleSide;
    // Contact shading baked in Blender.
    material.vertexColors = name !== "Cell";
  }

  const dots: Uniforms = {
    uGather: { value: 0 },
    uTime: { value: 0 },
    uPixelRatio: { value: 1 },
    uOpacity: { value: 0 },
  };
  const lines: Uniforms = { uDraw: { value: 0 }, uReveal: reveal, uOpacity: { value: 0 } };
  const dotMaterial = new THREE.ShaderMaterial({
    vertexShader: dotVertex,
    fragmentShader: dotFragment,
    uniforms: dots,
    transparent: true,
    depthWrite: false,
  });
  const lineMaterial = new THREE.ShaderMaterial({
    vertexShader: lineVertex,
    fragmentShader: lineFragment,
    uniforms: lines,
    transparent: true,
    depthWrite: false,
  });

  const depth = withReveal(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), reveal);
  depth.side = THREE.DoubleSide;

  const random = seeded(11);
  const spot = new THREE.Vector3();
  const root = new THREE.Group();
  const parts = [];
  // Every part takes a while to sample and trace, so the page may draw in between.
  for (const name of PART_NAMES) {
    await calm();
    if (!alive()) return null;
    const { out, dots: count } = PARTS[name];
    const group = new THREE.Group();
    const solids = new THREE.Group();
    const shapes: THREE.BufferGeometry[] = [];
    const hard: THREE.BufferGeometry[] = [];
    scene.getObjectByName(name)?.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const material = solid[(child.material as THREE.Material).name as keyof typeof solid] ?? solid.Frame;
      const mesh = new THREE.Mesh(child.geometry, material);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.customDepthMaterial = depth;
      solids.add(mesh);
      const bare = new THREE.BufferGeometry();
      bare.setAttribute("position", child.geometry.getAttribute("position"));
      bare.setIndex(child.geometry.getIndex());
      const shape = bare.toNonIndexed();
      shapes.push(shape);
      if (!NOT_IN_WIREFRAME.includes((child.material as THREE.Material).name)) hard.push(shape);
    });
    const merged = mergeGeometries(shapes);

    const sampler = new MeshSurfaceSampler(new THREE.Mesh(merged)).build();
    const home = new Float32Array(count * 3);
    const scatter = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      sampler.sample(spot);
      spot.toArray(home, i * 3);
      spot
        .set(random() - 0.5, random() - 0.5, random() - 0.5)
        .normalize()
        .multiplyScalar(2.2 + 3.6 * random());
      scatter.set([spot.x * 1.25, spot.y * 0.85, spot.z * 0.8], i * 3);
      seeds[i] = random();
    }
    const cloud = new THREE.BufferGeometry();
    cloud.setAttribute("position", new THREE.BufferAttribute(home, 3));
    cloud.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
    cloud.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const wire = new THREE.EdgesGeometry(mergeGeometries(hard), 32);
    const total = wire.getAttribute("position").count;
    const order = new Float32Array(total);
    for (let i = 0; i < total; i += 2) order[i] = order[i + 1] = random() * 0.88;
    wire.setAttribute("aSeed", new THREE.BufferAttribute(order, 1));

    const points = new THREE.Points(cloud, dotMaterial);
    const edges = new THREE.LineSegments(wire, lineMaterial);
    points.frustumCulled = edges.frustumCulled = false;
    points.renderOrder = edges.renderOrder = 3;
    group.add(solids, edges, points);
    root.add(group);
    parts.push({ group, solids, edges, points, out: new THREE.Vector3(...out) });
  }
  return { root, parts, reveal, dots, lines };
}
type Model = NonNullable<Awaited<ReturnType<typeof buildModel>>>;

export function Satellite({ progress }: { progress: RefObject<AboutProgress> }) {
  const { gl, scene: world, camera } = useThree();
  const { scene } = useGLTF(`${BASE}/satellite.glb${ASSET_VERSION}`, DRACO);
  const [textures, setTextures] = useState<Textures | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const [cells, tilt, foil] = await Promise.all([
        loadMap(`${BASE}/cells.webp`, { color: true, repeat: true }),
        loadMap(`${BASE}/cells-normal.webp`, { repeat: true }),
        loadMap(`${BASE}/foil-normal.webp`, { repeat: true }),
      ]);
      foil.repeat.set(1.4, 1.4);
      for (const map of [cells, tilt, foil]) {
        if (cancelled) return;
        await uploadInStrips(gl, map, () => !cancelled);
      }
      if (!cancelled) setTextures({ cells, tilt, foil });
    };
    load().catch(() => {
      // Without its textures the satellite is left out; the copy carries the section.
    });
    return () => {
      cancelled = true;
    };
  }, [gl]);

  const [model, setModel] = useState<Model | null>(null);
  useEffect(() => {
    if (!textures) return;
    let cancelled = false;
    buildModel(scene, textures, () => !cancelled).then((built) => {
      if (built) setModel(built);
    });
    return () => {
      cancelled = true;
    };
  }, [scene, textures]);

  useEffect(() => {
    if (!model) return;
    let cancelled = false;
    const warm = async () => {
      await gl.compileAsync(world, camera).catch(() => {});
      // Each part once with everything it will ever show, so its first appearance is not a pause.
      for (const part of model.parts) {
        await calm();
        if (cancelled) return;
        const looks = [model.root, ...model.parts.map(({ group }) => group), part.solids, part.edges, part.points];
        const seen = looks.map((look) => look.visible);
        looks.forEach((look) => {
          look.visible = look === model.root || look === part.group || !model.parts.some(({ group }) => group === look);
        });
        drawUnseen(gl, () => gl.render(world, camera));
        looks.forEach((look, index) => {
          look.visible = seen[index];
        });
      }
    };
    warm();
    return () => {
      cancelled = true;
    };
  }, [model, gl, world, camera]);

  const scratch = useMemo(
    () => ({ centre: new THREE.Vector3(), orbit: new THREE.Vector3(), hold: new THREE.Vector3() }),
    [],
  );
  const orbitLine = useRef<THREE.LineLoop>(null);
  const orbitMaterial = useRef<THREE.LineBasicMaterial>(null);
  const drift = useRef(0);
  const sun = useRef<THREE.DirectionalLight>(null);

  const ring = useMemo(() => {
    const points = Array.from({ length: 257 }, (_, i) => {
      const a = (i / 256) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
    });
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);

  useFrame((state, rawDelta) => {
    if (!model || !progress.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const time = state.clock.elapsedTime;
    const { phase } = progress.current;
    const gather = stage(0, phase);
    const draw = stage(1, phase);
    const build = stage(2, phase);
    const launch = stage(3, phase);
    model.root.visible = phase > -0.55;
    if (orbitLine.current) orbitLine.current.visible = launch > 0;
    if (!model.root.visible) return;

    const apart = ease(0.45, 1, draw) * (1 - ease(0, 0.42, build));
    const sweep = ease(0.36, 1, build);
    model.reveal.value = THREE.MathUtils.lerp(-SPAN - 0.1, SPAN + 0.25, sweep);
    model.dots.uGather.value = gather;
    model.dots.uTime.value = time;
    model.dots.uPixelRatio.value = state.gl.getPixelRatio();
    model.dots.uOpacity.value = ease(-0.55, -0.2, phase) * (1 - 0.94 * ease(0.2, 0.9, draw)) * (1 - ease(0, 0.4, build));
    model.lines.uDraw.value = draw;
    model.lines.uOpacity.value = 0.62 * ease(0, 0.2, draw);
    for (const part of model.parts) {
      part.group.position.copy(part.out).multiplyScalar(apart);
      part.solids.visible = sweep > 0;
      part.edges.visible = draw > 0 && sweep < 1;
      part.points.visible = model.dots.uOpacity.value > 0.005;
    }

    // Beside the copy on wide screens, below it on narrow ones. Matches the `side:` variant.
    const wide = isSide();
    const aspect = state.size.width / state.size.height;
    const height = EARTH_FRAME / 2;
    const width = height * aspect;
    const scale = wide ? Math.min(width * 0.058, 0.7) * (1 - 0.1 * apart) : Math.min(width * 0.088, 0.5) * (1 - 0.1 * apart);
    scratch.hold.set(wide ? width * 0.2 : 0, wide ? 0.1 : height * (-0.08 - 0.12 * upright(aspect)), 0);

    // The last phase carries it up onto an orbit around the same Earth.
    const radius = placeEarth({ ...progress.current, phase: Math.min(phase, 3.24) }, aspect, scratch.centre);
    const reach = radius * 1.2;
    // Glides along its orbit, back and forth so it never leaves the frame.
    drift.current += delta * launch;
    const angle = Math.PI / 2 - (wide ? 0.15 : 0) - Math.sin(drift.current * 0.16) * 0.11;
    scratch.orbit.set(
      scratch.centre.x + Math.cos(angle) * reach,
      scratch.centre.y + Math.sin(angle) * reach,
      scratch.centre.z,
    );
    model.root.position.lerpVectors(scratch.hold, scratch.orbit, launch);
    model.root.position.y += Math.sin(launch * Math.PI) * 0.5;
    // Left behind, up and past the camera, once the dive begins.
    const dive = diving(phase);
    model.root.position.x -= 3 * dive;
    model.root.position.y += 13 * dive;
    model.root.position.z += 12 * dive;
    if (dive >= 1) model.root.visible = false;
    model.root.scale.setScalar(THREE.MathUtils.lerp(scale, scale * 1.15, launch));
    model.root.rotation.set(
      0.3 + Math.sin(time * 0.31) * 0.03 + launch * 0.1,
      0.3 + phase * 0.13 + Math.sin(time * 0.22) * 0.06,
      0.1 - launch * 0.16,
    );
    if (sun.current) {
      sun.current.position.copy(model.root.position).add(SUN_OFFSET);
      sun.current.target.position.copy(model.root.position);
      sun.current.target.updateMatrixWorld();
    }
    if (orbitLine.current && orbitMaterial.current) {
      orbitLine.current.position.copy(scratch.centre);
      orbitLine.current.scale.setScalar(reach);
      orbitMaterial.current.opacity = 0.3 * ease(0.45, 1, launch) * (1 - ease(0, 0.25, dive));
    }
  });

  if (!model) return null;
  return (
    <>
      <directionalLight
        ref={sun}
        castShadow
        intensity={2.6}
        color="#fff1de"
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.012}
      >
        <orthographicCamera attach="shadow-camera" args={[-3.6, 3.6, 3.6, -3.6, 1, 24]} />
      </directionalLight>
      <primitive object={model.root} />
      <lineLoop ref={orbitLine} geometry={ring} visible={false}>
        <lineBasicMaterial ref={orbitMaterial} color="#7fb0ff" transparent opacity={0} depthWrite={false} />
      </lineLoop>
    </>
  );
}
