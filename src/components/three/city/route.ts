import * as THREE from "three";
import { upright } from "@/components/three/about/shared";
import { coverFov } from "@/components/three/room/flight";

/**
 * The camera's way home, in metres (x east, y up, z south). `at` is the scroll position in stops:
 * 0 the skyline, 1 the market, 2 the hospital, 3 the metro station, 4 to 7 its cars, 8 the desk at
 * OutFindr, 9 the dish on the hill. From there it looks up, and at SEAM the sky belongs to the room (10).
 */
export const LAST_STOP = 10;
export const SEAM = 9.5;

type Key = { at: number; from: [number, number, number]; to: [number, number, number]; fov: number };

/** A point `reach` metres away in the given compass direction (degrees, 0 east, 90 north) and height. */
const towards = ([x, y, z]: [number, number, number], heading: number, tilt: number, reach: number): [number, number, number] => {
  const a = THREE.MathUtils.degToRad(heading);
  const e = THREE.MathUtils.degToRad(tilt);
  return [x + Math.cos(a) * Math.cos(e) * reach, y + Math.sin(e) * reach, z - Math.sin(a) * Math.cos(e) * reach];
};

const HILL_EYE: [number, number, number] = [-344, 62.2, 448];
/** The open sky the room's window looks onto. */
const SKY = { heading: 125, tilt: 36 };
/** Middle of each car while the train stands in the station, rear to front. */
const CARS = [7.78, -10.74, -29.26, -47.78];

const KEYS: Key[] = [
  { at: -0.7, from: [30, 420, 470], to: [90, 0, -40], fov: 46 },
  { at: 0, from: [15, 92, 235], to: [95, 14, -45], fov: 40 },
  { at: 0.55, from: [-20, 38, 124], to: [14, 9, -12], fov: 40 },
  { at: 1, from: [-30, 6.4, 41], to: [-12.5, 7.6, -4], fov: 40 },
  { at: 1.28, from: [-6, 19, 62], to: [22, 9, -6], fov: 42 },
  { at: 1.6, from: [66, 33, 78], to: [122, 15, -14], fov: 44 },
  { at: 2, from: [136, 8.5, 37], to: [161, 17.5, -22], fov: 46 },
  // Up over the rooftops and down behind the arriving train.
  { at: 2.3, from: [186, 33, 74], to: [262, 16, -8], fov: 48 },
  { at: 2.62, from: [294, 35, 98], to: [342, 12, 18], fov: 48 },
  { at: 2.85, from: [345, 21, 66], to: [351, 12, 8], fov: 46 },
  { at: 3, from: [351, 15.2, 44], to: [351, 13.4, 0], fov: 44 },
  { at: 3.45, from: [355.4, 12.7, 29], to: [349.8, 11.4, -2], fov: 47 },
  ...CARS.map((z, index): Key => ({ at: 4 + index, from: [357, 11.3, z + 2.4], to: [350.35, 11.27, z + 0.6], fov: 50 })),
  // Off with the train between the buildings, then in through OutFindr's window.
  { at: 7.3, from: [354.5, 12.7, -54], to: [349.4, 11.7, -66], fov: 50 },
  { at: 7.5, from: [355.2, 15.6, -78], to: [350.2, 12.6, -108], fov: 50 },
  { at: 7.7, from: [351.8, 19, -128], to: [354.5, 15.6, -160], fov: 50 },
  { at: 7.85, from: [353.2, 19.6, -168], to: [368, 18, -184], fov: 48 },
  { at: 7.94, from: [361.4, 18.3, -184.2], to: [370, 17.9, -185.7], fov: 44 },
  { at: 8, from: [367.25, 17.82, -185.635], to: [368.6, 17.815, -185.635], fov: 38 },
  // Backwards out of the window, and up over the city as it begins to grow light.
  { at: 8.09, from: [360.4, 18.5, -184.8], to: [374, 18, -186.4], fov: 44 },
  { at: 8.24, from: [322, 38, -150], to: [366, 24, -192], fov: 48 },
  { at: 8.5, from: [96, 118, 118], to: [252, 44, -138], fov: 48 },
  { at: 8.78, from: [-226, 104, 372], to: [-128, 72, 60], fov: 47 },
  { at: 9, from: HILL_EYE, to: towards(HILL_EYE, 93, 3.6, 300), fov: 46 },
  { at: 9.28, from: [-344, 66, 446], to: towards([-344, 66, 446], 116, 24, 250), fov: 40 },
  { at: SEAM, from: [-346, 74, 440], to: towards([-346, 74, 440], SKY.heading, SKY.tilt, 250), fov: coverFov(36, 16 / 9) },
];

/** Middle of each landmark, which narrow windows centre on. */
const SUBJECT: Record<number, [number, number, number]> = {
  0: [95, 24, -45],
  1: [-3, 6, -4],
  2: [180, 13, -24],
};

const smooth = THREE.MathUtils.smoothstep;
const lerp = THREE.MathUtils.lerp;
const at = KEYS.map((key) => key.at);

/**
 * Monotone cubic through the keys: as smooth as a plain cubic, but it never swings past a key, which
 * matters between a window frame and a monitor.
 */
const track = (values: number[]) => {
  const slope = values.slice(1).map((value, i) => (value - values[i]) / (at[i + 1] - at[i]));
  const tangent = values.map((_, i) => {
    if (i === 0 || i === values.length - 1) return 0;
    const a = slope[i - 1];
    const b = slope[i];
    if (a * b <= 0) return 0;
    const ha = at[i] - at[i - 1];
    const hb = at[i + 1] - at[i];
    return (3 * (ha + hb)) / ((2 * hb + ha) / a + (hb + 2 * ha) / b);
  });
  return (i: number, t: number) => {
    const h = at[i + 1] - at[i];
    const s = (t - at[i]) / h;
    const s2 = s * s;
    const s3 = s2 * s;
    return (
      (2 * s3 - 3 * s2 + 1) * values[i] + (s3 - 2 * s2 + s) * h * tangent[i] +
      (3 * s2 - 2 * s3) * values[i + 1] + (s3 - s2) * h * tangent[i + 1]
    );
  };
};
const tracks = Array.from({ length: 7 }, (_, axis) => track(KEYS.map((key) => [...key.from, ...key.to, key.fov][axis])));
const row = new Float64Array(7);

const look = new THREE.Vector3();
const subject = new THREE.Vector3();

/**
 * Places the camera for scroll position `position`, with a slight drift towards the pointer.
 * `wide` leaves room for the copy beside the subject. `signal` (0 to 1) turns the view on the hill
 * up to the satellite while a message is on its way.
 */
export function travel(camera: THREE.PerspectiveCamera, position: number, aspect: number, x: number, y: number, wide: boolean, signal: number) {
  const t = THREE.MathUtils.clamp(position, at[0], at[at.length - 1]);
  let i = 0;
  while (i < at.length - 2 && at[i + 1] < t) i++;
  for (let axis = 0; axis < 7; axis++) row[axis] = tracks[axis](i, t);
  camera.position.set(row[0], row[1], row[2]);
  look.set(row[3], row[4], row[5]);
  let fov = row[6];
  const narrow = THREE.MathUtils.clamp((1.5 - aspect) / 0.6, 0, 1) * (1 - smooth(t, 2, 2.35));
  if (narrow > 0) {
    const low = Math.floor(THREE.MathUtils.clamp(t, 0, 1.999));
    subject.fromArray(SUBJECT[low]).lerp(look.fromArray(SUBJECT[low + 1]), smooth(t - low, 0, 1));
    look.set(row[3], row[4], row[5]).lerp(subject, narrow);
  }
  // On small windows the monitor takes the whole width and the heading stands above it.
  const desk = wide ? 0 : smooth(t, 7.86, 8) * (1 - smooth(t, 8, 8.12));
  if (desk > 0) {
    // Far enough back for the whole width of the screen.
    const across = 2 * Math.tan(THREE.MathUtils.degToRad(19)) * Math.min(1.75, Math.max(1, 16 / 9 / aspect)) * aspect;
    camera.position.x += (1.328 - Math.max(0.9, 1.08 / across)) * desk;
    // Phones also have copy below it.
    const lift = 0.05 - 0.09 * upright(aspect);
    camera.position.y += lift * desk;
    look.y += lift * desk;
    for (const point of [camera.position, look]) point.z += 0.235 * desk;
  }
  if (signal > 0) {
    subject.fromArray(towards([camera.position.x, camera.position.y, camera.position.z], 97, 9, 300));
    look.lerp(subject, signal);
    fov = lerp(fov, 52, signal);
  }
  const reach = camera.position.distanceTo(look);
  // On tall windows the copy sits above, so the building moves down.
  look.y += narrow * reach * (0.17 + 0.2 * upright(aspect)) * smooth(t, 0.4, 1);
  // Indoors the view barely drifts, so the copy on the monitor stays easy to read.
  const calm = 1 - 0.75 * smooth(t, 7.8, 8) * (1 - smooth(t, 8, 8.2));
  look.x += x * reach * 0.012 * calm * (1 - smooth(t, 7.6, 7.9) * (1 - smooth(t, 8.1, 8.4)));
  look.y -= y * reach * 0.008 * calm;
  // Sideways means along the train or the desk, once the view has turned that way.
  const turned = smooth(t, 3, 3.6) * (1 - smooth(t, 8.1, 8.5));
  const sway = x * lerp(0.5, 0.035, 1 - (calm - 0.25) / 0.75) * (turned > 0 ? 0.6 : 1);
  camera.position.x += sway * (1 - turned);
  camera.position.z += sway * turned * (t > 7.7 ? 1 : -1);
  camera.position.y -= y * lerp(0.22, 0.02, 1 - (calm - 0.25) / 0.75);
  camera.up.set(0, 1, 0);
  camera.lookAt(look);
  // Keep the same width in view when the window is narrower than 16:9.
  const half = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  // A car is as wide as the view, so on tall windows its outer logos need all of that width.
  const most = lerp(1.75, 2.7, smooth(t, 3.5, 4) * (1 - smooth(t, 7, 7.3)));
  const widen = Math.min(most, Math.max(1, 16 / 9 / aspect));
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(half * widen));
  // The desk is close enough to touch; everywhere else a far near plane keeps distant walls steady.
  camera.near = lerp(0.8, 0.12, smooth(t, 7.7, 7.85) * (1 - smooth(t, 8.15, 8.3)));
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
