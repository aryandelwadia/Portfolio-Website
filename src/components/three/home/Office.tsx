"use client";

import { useEffect, useMemo, useState, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { baked, DRACO, geometryOf, glass, HOME, HOME_VERSION, loadHomeMap, type Air, type Now } from "@/components/three/home/shared";

/** The building fronts onto the metro line; its own -Y side faces west. */
const PLACE = new THREE.Vector3(366, 0, -188);
/** Corners of the monitor on the desk, in world metres: top left, top right, bottom right, bottom left. */
const FRONT = 2.578;
const SCREEN = [
  [-0.49, 0.31],
  [0.49, 0.31],
  [0.49, -0.31],
  [-0.49, -0.31],
].map(([x, y]) => new THREE.Vector3(PLACE.x + FRONT, 16.62 + 1.2 + y, PLACE.z + 2.6 + x));

/** The CSS transform that lays a `width` x `height` box over four points on the page. */
function matrixTo(width: number, height: number, p: { x: number; y: number }[]) {
  const [a, b, c, d] = p;
  const dx1 = b.x - c.x;
  const dx2 = d.x - c.x;
  const dx3 = a.x - b.x + c.x - d.x;
  const dy1 = b.y - c.y;
  const dy2 = d.y - c.y;
  const dy3 = a.y - b.y + c.y - d.y;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const h = (dx1 * dy3 - dx3 * dy1) / det;
  const m = [
    (b.x - a.x + g * b.x) / width, (b.y - a.y + g * b.y) / width, 0, g / width,
    (d.x - a.x + h * d.x) / height, (d.y - a.y + h * d.y) / height, 0, h / height,
    0, 0, 1, 0,
    a.x, a.y, 0, 1,
  ];
  return `matrix3d(${m.map((value) => +value.toFixed(8)).join(",")})`;
}

type OfficeProps = { air: Air; now: Now; screen: RefObject<HTMLElement | null>; onReady: () => void };

/** OutFindr's floor beside the line. The page's own terminal is laid over the monitor on the desk. */
export function Office({ air, now, screen, onReady }: OfficeProps) {
  const { gl } = useThree();
  const { scene } = useGLTF(`${HOME}/office.glb${HOME_VERSION}`, DRACO);
  const [maps, setMaps] = useState<THREE.Texture[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const loaded = [await loadHomeMap(gl, "office"), await loadHomeMap(gl, "officein")];
      if (!cancelled) setMaps(loaded);
    };
    load().catch((error) => console.warn("The office could not be loaded", error));
    return () => {
      cancelled = true;
    };
  }, [gl]);

  const model = useMemo(() => {
    if (!maps) return null;
    const root = new THREE.Group();
    root.position.copy(PLACE);
    root.rotation.y = -Math.PI / 2;
    const floor = new THREE.Group();
    const add = (parent: THREE.Object3D, name: string, material: THREE.Material, order = 0) => {
      const mesh = new THREE.Mesh(geometryOf(scene, name), material);
      mesh.renderOrder = order;
      parent.add(mesh);
    };
    const lit = baked(air, { dawn: true });
    add(root, "Office", baked(air, { map: maps[0] }));
    add(root, "OfficeThin", lit);
    add(root, "OfficeSign", lit);
    add(floor, "OfficeIn", baked(air, { map: maps[1], dawn: true }));
    for (const name of ["OfficeProps", "OfficePeople", "HeroScreen"]) add(floor, name, lit);
    root.add(floor);
    add(root, "OfficeGlass", glass(air), 1);
    return { root, floor };
  }, [maps, scene, air]);

  useEffect(() => {
    if (model) onReady();
  }, [model, onReady]);

  const spot = useMemo(() => new THREE.Vector3(), []);
  useFrame((state) => {
    if (!model) return;
    const at = now.current;
    model.root.visible = at > 1.55 && at < 9.5;
    model.floor.visible = at > 7.2 && at < 8.6;

    const element = screen.current;
    if (!element) return;
    const shown = THREE.MathUtils.smoothstep(at, 7.86, 7.97) * (1 - THREE.MathUtils.smoothstep(at, 8.04, 8.13));
    element.style.opacity = shown.toFixed(3);
    element.style.visibility = shown < 0.01 ? "hidden" : "visible";
    if (shown < 0.01) return;
    state.camera.updateMatrixWorld();
    const points = SCREEN.map((corner) => {
      spot.copy(corner).project(state.camera);
      return { x: (spot.x * 0.5 + 0.5) * state.size.width, y: (0.5 - spot.y * 0.5) * state.size.height };
    });
    element.style.transform = matrixTo(element.offsetWidth, element.offsetHeight, points);
  });

  return model ? <primitive object={model.root} /> : null;
}
