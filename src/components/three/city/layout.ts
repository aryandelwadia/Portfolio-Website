import * as THREE from "three";

/** Background streets, buildings, cars and lamps around the two modelled landmarks (metres). */

const COLUMNS: [number, number][] = [
  [-690, -622], [-608, -540], [-526, -458], [-444, -376], [-362, -294], [-280, -212], [-198, -144],
  [-130, -78], [-62, -7], [7, 62], [76, 108], [122, 187], [201, 266], [280, 344], [358, 426],
  [440, 508], [522, 590], [604, 672], [686, 754], [768, 836],
];
/** Rows run north (negative z) to south. */
const ROWS: [number, number][] = [
  [-1010, -944], [-930, -864], [-850, -784], [-770, -704], [-690, -624], [-610, -544], [-530, -464],
  [-450, -384], [-370, -304], [-290, -230], [-216, -160], [-146, -94], [-80, 40], [56, 112], [126, 186],
];
const MARKET = { x0: -64, x1: 64, z0: -68, z1: 42 };
const HOSPITAL = { x0: 120, x1: 270, z0: -82, z1: 42 };
/** The metro runs along the middle of this street, on piers; its station and OutFindr's building stand beside it. */
export const METRO_X = 351;
const CLEARED = [
  { x0: 325, x1: 378, z0: -84, z1: 42 },
  { x0: 358, x1: 387, z0: -217, z1: -158 },
];
/** Lamps modelled around the landmarks, which get the same glow: x, height, z, size. */
const NEAR_LAMPS: [number, number, number, number][] = [
  [-31, 6, 14, 5], [14, 6, 31, 5], [30, 6, 20, 5], [32, 6, 36, 5], [-34, 6, -2, 5], [34, 6, -2, 5], [-34, 6, -26, 5], [34, 6, -26, 5],
  [-14, 4.6, 2.2, 4], [14, 4.6, 2.2, 4],
  [134, 6.8, 15.5, 5], [120, 6.8, 20, 5], [172, 6.8, 15.5, 5], [188, 6.8, 37, 5], [214, 6.8, 15.5, 5], [236, 6.8, 15.5, 5], [236, 6.8, 37, 5], [128, 6.8, 37, 5], [140, 6.8, -14, 5], [140, 6.8, -36, 5],
];
/** The modelled buildings: tile in the picture atlas, size in metres and size of one window bay. */
export const BLOCKS = {
  walkup: { tile: 0, width: 18, height: 21.3, cell: [3.0, 3.25] },
  tenement: { tile: 1, width: 21, height: 17.7, cell: [3.0, 3.2] },
  haussmann: { tile: 2, width: 23, height: 21.0, cell: [3.29, 3.3] },
  balconies: { tile: 3, width: 24, height: 23.4, cell: [4.8, 3.05] },
  office: { tile: 4, width: 25, height: 27.4, cell: [4.17, 3.6] },
  ribbon: { tile: 5, width: 26, height: 23.4, cell: [3.25, 3.6] },
  warehouse: { tile: 6, width: 24, height: 21.0, cell: [4.8, 3.9] },
  terrace: { tile: 7, width: 24, height: 14.1, cell: [3.0, 3.1] },
  deco: { tile: 8, width: 24.0, height: 79.2, cell: [2.4, 3.6] },
  glass: { tile: 9, width: 24.0, height: 104.9, cell: [1.6, 3.7] },
  slab: { tile: 10, width: 26.1, height: 50.8, cell: [2.9, 3.0] },
  bronze: { tile: 11, width: 24.0, height: 74.0, cell: [3.0, 3.7] },
} satisfies Record<string, { tile: number; width: number; height: number; cell: [number, number] }>;
export type BlockName = keyof typeof BLOCKS;
const HOMES: BlockName[] = ["walkup", "tenement", "haussmann", "balconies", "ribbon", "warehouse", "terrace", "walkup", "haussmann"];
const MIXED: BlockName[] = [...HOMES, "office", "ribbon", "slab"];
const TOWERS: BlockName[] = ["deco", "glass", "slab", "bronze"];
const DEPTH: Record<BlockName, number> = { walkup: 20.0, tenement: 20.0, haussmann: 22.0, balconies: 20.0, office: 24.0, ribbon: 24.0, warehouse: 24.0, terrace: 18.0, deco: 24.0, glass: 24.0, slab: 17.4, bronze: 24.0 };
const COOL_LIGHT: BlockName[] = ["office", "ribbon", "glass", "bronze"];

export const CARS = ["sedan", "hatch", "suv", "van"] as const;
/** Muted paint: black, graphite, silver, white, navy, dark red, taxi yellow. */
const PAINT = [[0.03, 0.032, 0.036], [0.1, 0.105, 0.115], [0.42, 0.43, 0.45], [0.7, 0.69, 0.66], [0.03, 0.055, 0.12], [0.2, 0.025, 0.02], [0.75, 0.38, 0.03]];
/** Cars beside the landmarks. Their shadows and reflections are baked into the ground there. */
const NEAR_CARS: [number, number, number, number][] = [
  [-52, 42.2, 0, 2], [-45, 42.2, Math.PI, 0], [38, 42.2, 0, 1], [45, 42.2, 0, 0], [206, 42.2, Math.PI, 1], [214, 42.2, 0, 2],
  [228, 42.2, 0, 0], [142, 42.2, Math.PI, 3], [220, -12, Math.PI / 2, 1], [223, -12, Math.PI / 2, 2], [226, -12, Math.PI * 1.5, 0], [229, -12, Math.PI / 2, 1],
];
/** Where the camera stops or slows down; detail is spent near these. */
const EYES: [number, number][] = [[-20, 110], [-30, 41], [66, 78], [136, 37], [351, -10], [355, -130]];
const nearness = (x: number, z: number) => Math.min(...EYES.map(([ex, ez]) => Math.hypot(x - ex, z - ez)));
const MAP = { x: 73, z: -412, width: 1600, depth: 1240 };

function generator(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const hits = (x: number, z: number, zone: typeof MARKET) =>
  x > zone.x0 && x < zone.x1 && z > zone.z0 && z < zone.z1;

export type Placed = { matrices: number[]; looks: number[] };
export type Traffic = { starts: number[]; runs: number[]; tints: number[] };
export type City = {
  /** Every building of one kind; `near` repeats those close enough to need their railings and roof plant. */
  blocks: Record<string, { all: Placed; near: Placed }>;
  /** Parked cars by model and detail level, such as "sedan0". */
  parked: Record<string, Placed>;
  /** Moving cars by model and detail level. */
  traffic: Record<string, Traffic>;
  posts: number[];
  points: THREE.BufferGeometry;
  ground: HTMLCanvasElement;
  map: typeof MAP;
};

export function buildCity(): City {
  const random = generator(41);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)];
  const blocks: City["blocks"] = {};
  const parked: City["parked"] = {};
  const traffic: City["traffic"] = {};
  const posts: number[] = [];
  const holder = new THREE.Object3D();
  const put = (list: Placed, x: number, z: number, turn: number, scale: [number, number, number], look: number[]) => {
    holder.position.set(x, 0, z);
    holder.rotation.y = turn;
    holder.scale.set(...scale);
    holder.updateMatrix();
    list.matrices.push(...holder.matrix.elements);
    list.looks.push(...look);
  };
  const empty = (): Placed => ({ matrices: [], looks: [] });

  // South to north, so the nearest buildings are drawn first and hide the rest.
  for (const [z0, z1] of [...ROWS].reverse()) {
    for (const [x0, x1] of COLUMNS) {
      const middle = (x0 + x1) / 2;
      if (hits(middle, (z0 + z1) / 2, MARKET) || hits(middle, (z0 + z1) / 2, HOSPITAL)) continue;
      // Houses stand back to back in pairs of rows, facing the street on either side.
      const pairs = Math.max(1, Math.round((z1 - z0) / 60));
      const depth = (z1 - z0) / pairs;
      for (let row = 0; row < pairs * 2; row++) {
        const south = row % 2 === 1;
        const edge = z0 + Math.floor(row / 2) * depth + (south ? depth - 1.6 : 1.6);
        const downtown = Math.exp(-((middle - 300) ** 2 / 210 ** 2 + (edge + 560) ** 2 / 190 ** 2));
        const far = THREE.MathUtils.smoothstep(-edge, 60, 320);
        const room = x1 - x0 - 3.2;
        const choose = (): BlockName => {
          if (edge > 45) return edge < 90 && Math.abs(middle) < 80 ? "terrace" : pick(["terrace", "tenement"] as const);
          if (random() < downtown * 1.25) return pick(TOWERS);
          return pick(far > 0.4 ? MIXED : HOMES);
        };
        // Try a few line-ups and keep the one that needs the least stretching.
        let best: BlockName[] = [];
        let fit = Infinity;
        for (let i = 0; i < 9; i++) {
          const line: BlockName[] = [];
          let total = 0;
          while (total < room * 0.88) {
            let next = choose();
            if (next === line[line.length - 1]) next = choose();
            line.push(next);
            total += BLOCKS[next].width;
          }
          const off = Math.abs(Math.log(room / total));
          if (off < fit) [best, fit] = [line, off];
        }
        const stretch = room / best.reduce((sum, name) => sum + BLOCKS[name].width, 0);
        let x = x0 + 1.6;
        for (const name of best) {
          const block = BLOCKS[name];
          const width = block.width * stretch;
          const deep = DEPTH[name];
          const tower = TOWERS.includes(name);
          const tall = edge > 45 ? 0.8 + random() * 0.1 : tower ? 0.72 + random() * 0.35 + downtown * random() * 0.5 : 0.92 + random() * 0.2;
          const cx = x + width / 2;
          const cz = edge + (south ? -deep / 2 : deep / 2);
          const cool = COOL_LIGHT.includes(name) && random() < 0.7 ? 1 : 0;
          const look = [random(), tower ? 0.1 + random() * 0.26 : 0.2 + random() * 0.28, cool, (tower ? 0.55 : 0.75) + random() * 0.45];
          x += width;
          if (CLEARED.some((zone) => cx + width / 2 > zone.x0 && cx - width / 2 < zone.x1 && cz > zone.z0 && cz < zone.z1)) continue;
          blocks[name] ??= { all: empty(), near: empty() };
          const scale: [number, number, number] = [stretch * 0.997, tall, 1];
          put(blocks[name].all, cx, cz, south ? 0 : Math.PI, scale, look);
          if (nearness(cx, cz) < 190) put(blocks[name].near, cx, cz, south ? 0 : Math.PI, scale, look);
        }
      }
    }
  }

  // Streets run through the gaps between blocks.
  const streetsX: number[] = [];
  for (let i = 1; i < COLUMNS.length; i++) {
    const middle = (COLUMNS[i - 1][1] + COLUMNS[i][0]) / 2;
    if (Math.abs(middle) > 1) streetsX.push(middle);
  }
  const streetsZ: number[] = [48];
  for (let i = 1; i < ROWS.length - 2; i++) streetsZ.push((ROWS[i - 1][1] + ROWS[i][0]) / 2);
  streetsZ.push(119);

  const position: number[] = [];
  const color: number[] = [];
  const run: number[] = [];
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1588;
  const ctx = canvas.getContext("2d")!;
  const scale = canvas.width / MAP.width;
  const px = (x: number) => (x - MAP.x + MAP.width / 2) * scale;
  const pz = (z: number) => (z - MAP.z + MAP.depth / 2) * scale;
  ctx.fillStyle = "#07080a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = "lighter";
  const pool = document.createElement("canvas");
  pool.width = pool.height = 64;
  const poolCtx = pool.getContext("2d")!;
  const glow = poolCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "rgba(255,170,92,0.62)");
  glow.addColorStop(0.35, "rgba(214,120,54,0.24)");
  glow.addColorStop(1, "rgba(120,60,20,0)");
  poolCtx.fillStyle = glow;
  poolCtx.fillRect(0, 0, 64, 64);

  // Pavements around the blocks and dashed centre lines.
  ctx.fillStyle = "rgb(9,9,10)";
  for (const [z0, z1] of ROWS) for (const [x0, x1] of COLUMNS) ctx.fillRect(px(x0 - 0.8), pz(z0 - 0.8), (x1 - x0 + 1.6) * scale, (z1 - z0 + 1.6) * scale);
  ctx.fillStyle = "rgb(20,20,19)";
  for (const x of streetsX) for (let z = 180; z > -1000; z -= 9) ctx.fillRect(px(x) - 0.4, pz(z), 0.8, 3.5 * scale);
  for (const z of streetsZ) for (let x = -700; x < 850; x += 9) ctx.fillRect(px(x), pz(z) - 0.4, 3.5 * scale, 0.8);

  const lamp = (x: number, z: number) => {
    const size = 34 * scale;
    ctx.drawImage(pool, px(x) - size / 2, pz(z) - size / 2, size, size);
    if (hits(x, z, MARKET) || hits(x, z, HOSPITAL)) return;
    if (Math.abs(x - METRO_X) < 12 && z > -66 && z < 26) return; // under the station
    if (nearness(x, z) < 240) posts.push(x, z);
    const white = random() < 0.16;
    position.push(x, 7.5, z);
    color.push(...(white ? [0.75, 0.85, 1] : [1, 0.55, 0.23]).map((c) => c * (1.0 + random() * 0.6)));
    run.push(0, 0, 4.2, 0);
  };
  const cars = (x: number, z: number, dx: number, dz: number, length: number, amount: number, level: number) => {
    for (let i = 0; i < amount; i++) {
      const away = random() < 0.5;
      // Cars keep clear of the metro's piers.
      const lane = Math.abs(x - METRO_X) < 1 ? 3 : 2.1;
      const offset = away ? lane : -lane;
      const speed = 8 + random() * 5;
      const phase = random();
      const sign = away ? 1 : -1;
      const model = random() < 0.12 ? "van" : pick(CARS.slice(0, 3));
      const body = (traffic[`${model}${level}`] ??= { starts: [], runs: [], tints: [] });
      body.starts.push(x + dz * offset - (away ? 0 : -dx * length), phase, z + dx * offset + (away ? 0 : dz * length));
      body.runs.push(dx * sign, dz * sign, length, speed);
      body.tints.push(...pick(PAINT));
      // Two lights per car: white when it comes towards the camera, red when it leaves.
      for (const half of [-0.7, 0.7]) {
        position.push(x + dz * (offset + half) - (away ? 0 : -dx * length), phase, z + dx * (offset + half) + (away ? 0 : dz * length));
        color.push(...(away ? [0.9, 0.06, 0.03] : [1, 0.92, 0.78]));
        run.push(dx * sign, dz * sign, length, speed);
      }
    }
  };
  const park = (x: number, z: number, turn: number, model: number) => {
    const near = nearness(x, z);
    const list = (parked[`${CARS[model]}${near < 62 ? 0 : near < 130 ? 1 : 2}`] ??= empty());
    put(list, x, z, turn, [1, 1, 1], [...pick(PAINT.slice(0, 6)), 0]);
  };
  for (const [x, z, turn, model] of NEAR_CARS) park(x, z, turn, model);
  const kerb = (from: number, to: number, place: (at: number) => number[], crossings: number[], turn: number) => {
    for (const side of [-1, 1]) {
      for (let at = from; at > to; at -= 6 + random() * 1.2) {
        const [cx, cz] = place(at);
        const x = cx + (turn ? side * 4.95 : 0);
        const z = cz + (turn ? 0 : side * (cz === 48 ? 5.8 : 4.95));
        if (random() < 0.3 || nearness(x, z) > 260 || crossings.some((c) => Math.abs(c - at) < 11)) continue;
        if (hits(x, z, MARKET) || hits(x, z, HOSPITAL)) continue;
        park(x, z, turn + (side > 0 ? 0 : Math.PI) + (random() - 0.5) * 0.03, random() < 0.1 ? 3 : Math.floor(random() * 3));
      }
    }
  };
  for (const x of streetsX) {
    for (let z = 180; z > -1000; z -= 27) {
      if (hits(x, z, MARKET) || hits(x, z, HOSPITAL)) continue;
      lamp(x + (Math.round(z / 27) % 2 ? 6.4 : -6.4), z);
    }
    // The hospital stands across one of these streets, so its traffic starts behind it.
    if (hits(x, 0, HOSPITAL)) cars(x, -90, 0, -1, 880, 10, 2);
    else cars(x, 180, 0, -1, 1150, 13, 2);
    kerb(180, -420, (at) => [x, at], streetsZ, Math.PI / 2);
  }
  for (const z of streetsZ) {
    for (let x = -700; x < 850; x += 29) {
      if (z < 40 && z > -80 && (hits(x, z, MARKET) || hits(x, z, HOSPITAL))) continue;
      lamp(x, z + (Math.round(x / 29) % 2 ? 6.6 : -6.6));
    }
    cars(-700, z, 1, 0, 1540, z === 48 ? 34 : 15, z === 48 ? 1 : 2);
    kerb(420, -260, (at) => [at, z], streetsX, 0);
  }

  for (const [x, y, z, size] of NEAR_LAMPS) {
    position.push(x, y, z);
    color.push(0.62, 0.4, 0.21);
    run.push(0, 0, size, 0);
  }

  const points = new THREE.BufferGeometry();
  points.setAttribute("position", new THREE.BufferAttribute(new Float32Array(position), 3));
  points.setAttribute("aColor", new THREE.BufferAttribute(new Float32Array(color), 3));
  points.setAttribute("aRun", new THREE.BufferAttribute(new Float32Array(run), 4));
  return {
    blocks,
    parked,
    traffic,
    posts,
    points,
    ground: canvas,
    map: MAP,
  };
}
