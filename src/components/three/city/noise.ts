import * as THREE from "three";

/** A seamless square of soft, layered noise for the clouds. */
export function cloudNoise(size = 512) {
  const total = new Float32Array(size * size);
  let state = 97;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  let strength = 0.5;
  for (let cells = 8; cells <= 256; cells *= 2) {
    const grid = Float32Array.from({ length: cells * cells }, random);
    const step = cells / size;
    for (let y = 0; y < size; y++) {
      const gy = y * step;
      const y0 = Math.floor(gy);
      const fy = gy - y0;
      const sy = fy * fy * (3 - 2 * fy);
      const rowA = y0 * cells;
      const rowB = ((y0 + 1) % cells) * cells;
      for (let x = 0; x < size; x++) {
        const gx = x * step;
        const x0 = Math.floor(gx);
        const x1 = (x0 + 1) % cells;
        const fx = gx - x0;
        const sx = fx * fx * (3 - 2 * fx);
        const top = grid[rowA + x0] + (grid[rowA + x1] - grid[rowA + x0]) * sx;
        const low = grid[rowB + x0] + (grid[rowB + x1] - grid[rowB + x0]) * sx;
        total[y * size + x] += strength * (top + (low - top) * sy);
      }
    }
    strength *= 0.5;
  }
  const data = Uint8Array.from(total, (value) => Math.min(255, Math.round(value * 259)));
  const map = new THREE.DataTexture(data, size, size, THREE.RedFormat);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
