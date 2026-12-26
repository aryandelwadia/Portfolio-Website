"use client";

import { useEffect, useMemo, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { skillGroups } from "@/constants/portfolio";
import { standing } from "@/components/three/city/crowd";
import { METRO_X } from "@/components/three/city/layout";
import { baked, DRACO, geometryOf, HOME, HOME_VERSION, loadHomeMap, type Air, type Now } from "@/components/three/home/shared";
import { DECAL, decals, ledBoard, trainGlass } from "@/components/three/home/signs";

/** Middle of the station along the line (metres south). */
const STATION_Z = -20;
const HALF_STATION = 42;
const RAIL = 9;
/** Trains keep left, so the northbound one runs on the west track. */
const TRACK = -2.1;
const CAR_PITCH = 18.52;
const CAR_AT = [-1.5, -0.5, 0.5, 1.5].map((n) => n * CAR_PITCH);
const SPAN = 27;
/** Streets that pass under the line, which piers must not stand in. */
const CROSSINGS = [48, 119, -87, -153, -223, -297, -377, -457, -537, -617, -697, -777, -857, -937];
const MAPS = ["station", "carmid", "carcab"] as const;

/** How far north of its place in the station the train is, for a scroll position. */
function trainAt(at: number) {
  if (at < 3) {
    const left = 1 - THREE.MathUtils.clamp((at - 2.28) / 0.72, 0, 1);
    return -330 * Math.pow(left, 2.3);
  }
  const gone = Math.max(0, at - 7.06);
  return 300 * Math.pow(gone, 1.75) * (1 + gone * 0.9);
}

type MetroProps = { air: Air; now: Now; onReady: () => void };

/** The station, its viaduct across the city, and a train whose four cars carry the skills as logos. */
export function Metro({ air, now, onReady }: MetroProps) {
  const { gl } = useThree();
  const { scene } = useGLTF(`${HOME}/metro.glb${HOME_VERSION}`, DRACO);
  const { scene: stock } = useGLTF(`${HOME}/train.glb${HOME_VERSION}`, DRACO);
  const [maps, setMaps] = useState<THREE.Texture[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const loaded: THREE.Texture[] = [];
      for (const name of MAPS) loaded.push(await loadHomeMap(gl, name));
      if (!cancelled) setMaps(loaded);
    };
    load().catch((error) => console.warn("The station could not be loaded", error));
    return () => {
      cancelled = true;
    };
  }, [gl]);

  const model = useMemo(() => {
    if (!maps) return null;
    const root = new THREE.Group();
    root.position.set(METRO_X, 0, STATION_Z);
    const add = (parent: THREE.Object3D, name: string, material: THREE.Material, order = 0) => {
      const mesh = new THREE.Mesh(geometryOf(/^(Car|Riders|Glass)/.test(name) ? stock : scene, name), material);
      mesh.renderOrder = order;
      parent.add(mesh);
      return mesh;
    };
    const lit = baked(air);
    const station = new THREE.Group();
    add(station, "Station", baked(air, { map: maps[0] }));
    for (const name of ["StationThin", "StationSign", "StationPeople"]) add(station, name, lit);
    root.add(station);

    const welcome = ledBoard("LET\u2019S BUILD COOL SHIT!!!   \u2014   NEXT STOP: SKILLS   \u2014", [11.4, 1.0], 26, air);
    welcome.position.set(0, 14.75, HALF_STATION + 0.95);
    station.add(welcome);

    // Spans and piers north and south of the station, across the whole city.
    const spans: number[] = [];
    const piers: number[] = [];
    for (const side of [1, -1]) {
      const from = side * HALF_STATION;
      for (let i = 0; ; i++) {
        const z = from + side * SPAN * (i + 0.5);
        if (z + STATION_Z > 215 || z + STATION_Z < -1010) break;
        spans.push(z);
        let pier = from + side * SPAN * (i + 1);
        for (const street of CROSSINGS) {
          const off = pier + STATION_Z - street;
          if (Math.abs(off) < 8.5) pier += (off < 0 ? -1 : 1) * (8.5 - Math.abs(off));
        }
        piers.push(pier);
      }
    }
    const open = baked(air, { open: true });
    const repeat = (name: string, places: number[]) => {
      const mesh = new THREE.InstancedMesh(geometryOf(scene, name), open, places.length);
      const matrix = new THREE.Matrix4();
      places.forEach((z, i) => mesh.setMatrixAt(i, matrix.makeTranslation(0, 0, z)));
      root.add(mesh);
      return standing(mesh, null);
    };
    const line = [repeat("Viaduct", spans), repeat("Pier", piers)];

    const train = new THREE.Group();
    train.position.set(TRACK, RAIL, 0);
    root.add(train);
    const panel = new THREE.PlaneGeometry(...DECAL).rotateY(Math.PI / 2);
    const hanger = new THREE.CylinderGeometry(0.018, 0.018, 4.4, 6);
    const steel = new THREE.MeshBasicMaterial({ color: "#3a3a3c" });
    const cars = CAR_AT.map((y, index) => {
      const cab = index === 0 || index === 3;
      const kind = cab ? "CarCab" : "CarMid";
      const shell = { value: 1 };
      const inside = { value: 1 };
      const active = { value: 0 };
      const car = new THREE.Group();
      car.position.z = -y;
      const body = new THREE.Group();
      // The rear cab faces the other way: mirrored, so its lit side stays towards the platform.
      if (index === 0) body.scale.z = -1;
      add(body, kind, baked(air, { map: maps[cab ? 2 : 1], gain: shell }));
      const room = baked(air, { gain: inside });
      add(body, `${kind}In`, room);
      add(body, cab ? "RidersCab" : "RidersMid", room);
      const covered = { value: 1 };
      add(body, cab ? "GlassCab" : "GlassMid", trainGlass(air, covered), 1);
      car.add(body);
      const vinyl = new THREE.Mesh(panel, decals(skillGroups[index].logos.map((logo) => logo.icon), active, air));
      vinyl.position.set(1.458, 1.45, 0);
      vinyl.renderOrder = 2;
      car.add(vinyl);
      if (cab) {
        // Behind the top of the windscreen, leaning back with it.
        const end = index === 0 ? 1 : -1;
        const sign = ledBoard("HOME", [0.95, 0.2], 12, air);
        sign.position.set(0, 2.9, end * 10.86);
        sign.rotation.set(end * -0.44, end > 0 ? 0 : Math.PI, 0);
        car.add(sign);
      }
      train.add(car);

      // The board above the platform names the kind of skills on the car below it.
      const board = ledBoard(`${skillGroups[index].title.toUpperCase()}   \u2014   `, [5.4, 0.46], 24, air);
      for (const side of [-2, 2]) {
        const rod = new THREE.Mesh(hanger, steel);
        rod.position.set(side, 2.4, -0.09);
        board.add(rod);
      }
      // Between the tracks, low enough to sit in frame between the menu and the roof of the train.
      board.position.set(0, 13.05, -y);
      board.rotation.y = Math.PI / 2;
      station.add(board);
      return { car, shell, inside, active, covered, y };
    });
    return { root, train, cars, station, line };
  }, [maps, scene, stock, air]);

  useEffect(() => {
    if (model) onReady();
  }, [model, onReady]);

  const view = useMemo(() => ({ frustum: new THREE.Frustum(), matrix: new THREE.Matrix4(), eye: new THREE.Vector3() }), []);
  useFrame(({ camera }, rawDelta) => {
    if (!model) return;
    // In the station's own coordinates, where the spans were laid out.
    view.matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(model.root.matrixWorld);
    view.frustum.setFromProjectionMatrix(view.matrix);
    view.eye.copy(camera.position).sub(model.root.position);
    for (const crowd of model.line) crowd.update(view.frustum, view.eye, 0);
    const at = now.current;
    const delta = Math.min(rawDelta, 0.05);
    // The line is part of the skyline; the busy parts only draw while they can be seen.
    model.station.visible = at > 1.55 && at < 8.75;
    model.train.visible = at > 2.2 && at < 8.6;
    const run = trainAt(at);
    model.train.position.z = -run;
    const reading = at > 3.35 && at < 7.4;
    model.cars.forEach(({ car, shell, inside, active, covered: glazing, y }, index) => {
      const chosen = reading && Math.abs(at - 4 - index) < 0.55;
      active.value = THREE.MathUtils.damp(active.value, chosen ? 1 : 0, chosen ? 3.2 : 6, delta);
      // Station light falls off as each car leaves the roof behind.
      const z = Math.abs(y + run);
      const covered = 1 - THREE.MathUtils.smoothstep(z, HALF_STATION - 5, HALF_STATION + 12);
      glazing.value = covered;
      const focus = reading ? THREE.MathUtils.lerp(0.5, 1.12, active.value) : 0.9;
      shell.value = THREE.MathUtils.lerp(0.2, focus, covered);
      inside.value = reading ? THREE.MathUtils.lerp(0.55, 1.25, active.value) : 1;
      car.visible = true;
    });
  });

  return model ? <primitive object={model.root} /> : null;
}
