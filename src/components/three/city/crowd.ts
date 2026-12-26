import * as THREE from "three";

/** Metres added around everything, so slow drifts of the camera seldom change what is drawn. */
const MARGIN = 4;

type Column = { attribute: THREE.InstancedBufferAttribute; source: Float32Array; size: number };
type Options = {
  mesh: THREE.Mesh;
  columns: Column[];
  radii: Float32Array;
  /** Writes where copy `index` is now. */
  centre: (index: number, time: number, out: THREE.Vector3) => void;
  /** Copies further away than this are too small to see. */
  reach: () => number;
  /** Copies nearer than this are drawn by a more detailed crowd. */
  from?: Float32Array;
  setCount: (count: number) => void;
};
export type Crowd = { update: (frustum: THREE.Frustum, eye: THREE.Vector3, time: number) => void };

const ball = new THREE.Sphere();

/**
 * Many copies of one mesh, of which only those in view are drawn. The graphics card would otherwise
 * work through every railing and car of the whole city in every frame.
 */
function crowd({ mesh, columns, radii, centre, reach, from, setCount }: Options): Crowd {
  const total = radii.length;
  let shown = new Int32Array(total).fill(-1);
  let next = new Int32Array(total);
  let count = -1;
  mesh.frustumCulled = false;
  for (const { attribute } of columns) attribute.setUsage(THREE.DynamicDrawUsage);
  return {
    update(frustum, eye, time) {
      let found = 0;
      const limit = reach();
      let same = true;
      for (let i = 0; i < total; i++) {
        centre(i, time, ball.center);
        ball.radius = radii[i] + MARGIN;
        const away = ball.center.distanceTo(eye);
        if (away >= limit || (from && away < from[i]) || !frustum.intersectsSphere(ball)) continue;
        if (shown[found] !== i) same = false;
        next[found++] = i;
      }
      if (same && found === count) return;
      count = found;
      [shown, next] = [next, shown];
      for (const { attribute, source, size } of columns) {
        const target = attribute.array as Float32Array;
        for (let k = 0; k < found; k++) {
          const start = shown[k] * size;
          for (let j = 0; j < size; j++) target[k * size + j] = source[start + j];
        }
        attribute.clearUpdateRanges();
        attribute.addUpdateRange(0, found * size);
        attribute.needsUpdate = true;
      }
      mesh.visible = found > 0;
      setCount(found);
    },
  };
}

/** Copies that stand still. */
export function standing(mesh: THREE.InstancedMesh, looks: THREE.InstancedBufferAttribute | null, reach = () => Infinity, from?: Float32Array): Crowd {
  const total = mesh.count;
  const matrices = (mesh.instanceMatrix.array as Float32Array).slice();
  const centres = new Float32Array(total * 3);
  const radii = new Float32Array(total);
  const matrix = new THREE.Matrix4();
  mesh.geometry.computeBoundingSphere();
  for (let i = 0; i < total; i++) {
    ball.copy(mesh.geometry.boundingSphere!).applyMatrix4(matrix.fromArray(matrices, i * 16));
    ball.center.toArray(centres, i * 3);
    radii[i] = ball.radius;
  }
  return crowd({
    mesh,
    columns: [
      { attribute: mesh.instanceMatrix, source: matrices, size: 16 },
      ...(looks ? [{ attribute: looks, source: (looks.array as Float32Array).slice(), size: looks.itemSize }] : []),
    ],
    radii,
    centre: (i, _, out) => out.fromArray(centres, i * 3),
    reach,
    from,
    setCount: (count) => {
      mesh.count = count;
    },
  });
}

/** Cars, which the shader moves along their road. This follows the same path. */
export function driving(mesh: THREE.Mesh<THREE.InstancedBufferGeometry>, reach: () => number): Crowd {
  const { geometry } = mesh;
  const [starts, runs, looks] = ["aStart", "aRun", "aLook"].map((name) => geometry.getAttribute(name) as THREE.InstancedBufferAttribute);
  const start = (starts.array as Float32Array).slice();
  const run = (runs.array as Float32Array).slice();
  return crowd({
    mesh,
    columns: [
      { attribute: starts, source: start, size: 3 },
      { attribute: runs, source: run, size: 4 },
      { attribute: looks, source: (looks.array as Float32Array).slice(), size: 3 },
    ],
    radii: new Float32Array(starts.count).fill(5),
    centre: (i, time, out) => {
      const s = start[i * 3 + 1] + (time * run[i * 4 + 3]) / run[i * 4 + 2];
      const along = run[i * 4 + 2] * (s - Math.floor(s));
      out.set(start[i * 3] + run[i * 4] * along, 1, start[i * 3 + 2] + run[i * 4 + 1] * along);
    },
    reach,
    setCount: (count) => {
      geometry.instanceCount = count;
    },
  });
}
