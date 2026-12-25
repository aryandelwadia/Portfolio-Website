import * as THREE from "three";

/** Scroll state shared by everything in the About scene, updated once per frame. */
export type AboutProgress = {
  /** 0 when About enters from below, 1 when its intro fills the screen. */
  rise: number;
  /** Position in the phases: 0 to 1 is the first phase, 1 to 2 the second, and so on. */
  phase: number;
};

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export const ease = (from: number, to: number, value: number) => {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** How far the animation belonging to phase `index` (from 0) has played. */
export const stage = (index: number, phase: number) =>
  index === 0 ? ease(-0.4, 0.22, phase) : ease(index - 0.55, index + 0.2, phase);

/** The dive from orbit down to Earth, after the last phase has come to rest. */
export const diving = (phase: number) => ease(3.24, 3.98, phase);

/**
 * Browsers keep these files for a week. Raise this number whenever a file in
 * public/models/earth or public/models/satellite changes.
 */
export const ASSET_VERSION = "?v=2";

/** Decodes away from the main thread; `gray` keeps one channel to save graphics memory. */
export async function loadMap(
  url: string,
  { gray = false, color = false, repeat = false }: { gray?: boolean; color?: boolean; repeat?: boolean } = {},
) {
  const loader = new THREE.ImageBitmapLoader();
  loader.setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });
  const map = new THREE.Texture(await loader.loadAsync(url + ASSET_VERSION));
  map.flipY = false;
  if (gray) {
    map.format = THREE.RedFormat;
    map.unpackAlignment = 1;
  }
  if (color) map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  if (repeat) map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  map.needsUpdate = true;
  return map;
}

/** Draws once while the scene is off screen, so shaders and meshes are ready before they are seen. */
export function warmUp(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
  const box = gl.domElement.getBoundingClientRect();
  if (box.top < window.innerHeight && box.bottom > 0) return;
  gl.render(scene, camera);
}

export const pause = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

/** Tries again after a short wait, so one dropped request does not leave the scene empty. */
export async function retry<T>(task: () => Promise<T>, attempts = 3): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await task();
    } catch (error) {
      if (attempt >= attempts) throw error;
      await pause(attempt * 800);
    }
  }
}
