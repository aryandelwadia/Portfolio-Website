import * as THREE from "three";

/**
 * The camera's way through the city, in metres (x east, y up, z south).
 * `at` is the scroll position in stops: 0 the skyline, 1 the market, 2 the hospital.
 */
type Key = { at: number; from: [number, number, number]; to: [number, number, number]; fov: number };

const KEYS: Key[] = [
  { at: -0.7, from: [30, 420, 470], to: [90, 0, -40], fov: 46 },
  { at: 0, from: [15, 92, 235], to: [95, 14, -45], fov: 40 },
  { at: 0.55, from: [-20, 38, 124], to: [14, 9, -12], fov: 40 },
  { at: 1, from: [-30, 6.4, 41], to: [-12.5, 7.6, -4], fov: 40 },
  { at: 1.28, from: [-6, 19, 62], to: [22, 9, -6], fov: 42 },
  { at: 1.6, from: [66, 33, 78], to: [122, 15, -14], fov: 44 },
  { at: 2, from: [136, 8.5, 37], to: [161, 17.5, -22], fov: 46 },
  { at: 2.8, from: [132, 15, 45], to: [161, 24, -22], fov: 46 },
];

/** Middle of each landmark, which narrow windows centre on. */
const SUBJECT: Record<number, [number, number, number]> = {
  0: [95, 24, -45],
  1: [-3, 6, -4],
  2: [180, 13, -24],
};

const curve = new THREE.CubicInterpolant(
  new Float32Array(KEYS.map((key) => key.at)),
  new Float32Array(KEYS.flatMap((key) => [...key.from, ...key.to, key.fov])),
  7,
  new Float32Array(7),
);

const look = new THREE.Vector3();
const subject = new THREE.Vector3();

/** Places the camera for scroll position `at`, with a slight drift towards the pointer. */
export function travel(camera: THREE.PerspectiveCamera, at: number, aspect: number, x: number, y: number) {
  const t = THREE.MathUtils.clamp(at, KEYS[0].at, KEYS[KEYS.length - 1].at);
  const row = curve.evaluate(t) as unknown as ArrayLike<number>;
  camera.position.set(row[0], row[1], row[2]);
  look.set(row[3], row[4], row[5]);
  const narrow = THREE.MathUtils.clamp((1.5 - aspect) / 0.6, 0, 1);
  if (narrow > 0) {
    const low = Math.floor(THREE.MathUtils.clamp(t, 0, 2));
    const high = Math.min(2, low + 1);
    subject.fromArray(SUBJECT[low]).lerp(look.fromArray(SUBJECT[high]), THREE.MathUtils.smoothstep(t - low, 0, 1));
    look.set(row[3], row[4], row[5]).lerp(subject, narrow);
  }
  const reach = camera.position.distanceTo(look);
  // On tall windows the copy sits above, so the building moves down.
  look.y += narrow * reach * 0.17 * THREE.MathUtils.smoothstep(t, 0.4, 1);
  look.x += x * reach * 0.012;
  look.y -= y * reach * 0.008;
  camera.position.x += x * 0.5;
  camera.position.y -= y * 0.22;
  camera.lookAt(look);
  // Keep the same width in view when the window is narrower than 16:9.
  const half = Math.tan(THREE.MathUtils.degToRad(row[6] / 2));
  const widen = Math.min(1.75, Math.max(1, 16 / 9 / aspect));
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(half * widen));
  camera.updateProjectionMatrix();
}

/** The view for each section of a case study, close to where the building's light was baked. */
type Shot = Omit<Key, "at">;
const SHOTS: Shot[][] = [
  [
    { from: [-30, 6.4, 41], to: [0, 8, 2], fov: 46 },
    { from: [-27, 5.6, 38], to: [2, 8.5, 2], fov: 26 },
    { from: [-28, 6, 38], to: [0, 12, 0], fov: 24 },
    { from: [-28, 4.6, 37], to: [-14, 2, 12], fov: 24 },
    { from: [-25, 5.4, 36], to: [4, 3, -4], fov: 19 },
    { from: [-28, 5.6, 38], to: [-14, 8, 2], fov: 22 },
    { from: [-34, 11, 50], to: [0, 8, 0], fov: 46 },
  ],
  [
    { from: [136, 8.5, 37], to: [184, 16, -22], fov: 50 },
    { from: [137, 7.5, 36], to: [199, 6.5, -10], fov: 29 },
    { from: [135, 8.5, 37], to: [165, 18, -20], fov: 30 },
    { from: [137, 9, 36], to: [188, 22, -27], fov: 19 },
    { from: [138, 6.5, 35], to: [190, 3.5, -16], fov: 19 },
    { from: [136, 9, 37], to: [186, 40, -28], fov: 24 },
    { from: [132, 13, 45], to: [186, 16, -24], fov: 52 },
  ],
];
export const SHOT_COUNT = SHOTS[0].length;
/** Which case study is open and which section it shows; null while none is. */
export type OpenShot = { project: number; step: number } | null;

/** Time in seconds the camera takes to swing most of the way to a new view. */
const SWING = 0.5;
const VALUES = 9;
const now = new Float64Array(VALUES);
const speed = new Float64Array(VALUES);
let held = false;

/**
 * Call after `travel`. While a case study is open the camera leaves its route for that section's view,
 * framed beside the panel (or above it on narrow windows), and glides back once it closes.
 */
export function focus(camera: THREE.PerspectiveCamera, open: OpenShot, wide: boolean, aspect: number, x: number, y: number, delta: number) {
  if (!open && !held) return;
  const base = [...camera.position.toArray(), look.x, look.y, look.z, camera.fov, 0, 0];
  let goal = base;
  if (open) {
    const shot = SHOTS[open.project][open.step];
    const half = Math.tan(THREE.MathUtils.degToRad(shot.fov / 2));
    const widen = Math.min(1.75, Math.max(1, 16 / 9 / aspect));
    const fov = THREE.MathUtils.radToDeg(2 * Math.atan(half * widen));
    goal = [
      shot.from[0] + x * 0.45, shot.from[1] - y * 0.2, shot.from[2],
      shot.to[0] + x * 0.35, shot.to[1] - y * 0.2, shot.to[2],
      fov, wide ? 0.36 : 0, wide ? 0 : 0.42,
    ];
  }
  if (!held) {
    now.set(base);
    speed.fill(0);
    held = true;
  }
  // A critically damped spring: starts gently, never overshoots, and can be redirected mid-move.
  const omega = 2 / SWING;
  const k = omega * delta;
  const decay = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k);
  let rest = 0;
  for (let i = 0; i < VALUES; i++) {
    const change = now[i] - goal[i];
    const step = (speed[i] + omega * change) * delta;
    speed[i] = (speed[i] - omega * step) * decay;
    now[i] = goal[i] + (change + step) * decay;
    rest = Math.max(rest, Math.abs(now[i] - goal[i]) + Math.abs(speed[i]));
  }
  if (!open && rest < 0.004) held = false;
  camera.position.set(now[0], now[1], now[2]);
  look.set(now[3], now[4], now[5]);
  camera.lookAt(look);
  camera.fov = now[6];
  camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8] = -now[7];
  camera.projectionMatrix.elements[9] = -now[8];
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
