import * as THREE from "three";

/** Blender (x, y, z-up) to three (x, y-up, z). */
export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, z, -y);

export const HOME_VIEW = { position: v(4.98, 0.2, 1.55), target: v(1.8, 4.2, 1.08), lens: 20, sway: 1 };

/**
 * Flight between the room and open sky, through the window: forwards in the hero, backwards at the
 * end of the page. Each row: position (Blender axes), heading and tilt in degrees, lens. Rows sit at
 * the positions in FLIGHT_AT.
 */
const FLIGHT_AT = [0, 0.35, 0.6, 0.72, 0.86, 1, 1.7];
const FLIGHT_ROWS = [
  [4.98, 0.2, 1.55, 128.5, -5.26, 20],
  [3.5, 3.1, 1.5, 126, -3, 21.5],
  [2.2, 5.35, 1.46, 125, 0, 27],
  [1.62, 6.5, 1.46, 125, 1, 30],
  [0.7, 7.9, 1.9, 125, 12, 34],
  [-0.6, 10, 4, 125, 34, 36],
  [-3.6, 14.3, 7.6, 125, 36, 36],
];
export const FLIGHT_END = 1.7;
export const flightCurve = new THREE.CubicInterpolant(
  new Float32Array(FLIGHT_AT),
  new Float32Array(FLIGHT_ROWS.flat()),
  6,
  new Float32Array(6),
);

const FILM_WIDTH = 36;
const RENDER_ASPECT = 16 / 9;

/**
 * Upright phones only see a slice of the room, so it is taken from a little left of the middle, where the
 * bed, the shelves and the window are. The same crop as `object-position: 38%` on the hero's picture. Call after
 * setting the lens; `amount` fades it out.
 */
export function frameUpright(camera: THREE.PerspectiveCamera, width: number, height: number, amount: number) {
  const slice = Math.min(1, width / height / RENDER_ASPECT);
  const shift = width < 768 ? (0.24 * (1 - slice) * amount) / slice : 0;
  camera.projectionMatrix.elements[8] = -shift;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}

/** Same crop as `object-fit: cover` on a 16:9 picture. */
export function coverFov(lens: number, aspect: number) {
  const halfWidth = FILM_WIDTH / 2 / lens;
  const halfHeight = halfWidth / Math.max(aspect, RENDER_ASPECT);
  return THREE.MathUtils.radToDeg(2 * Math.atan(halfHeight));
}
