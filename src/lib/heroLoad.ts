/**
 * How far the opening scene has loaded, shared by the loader (which shows it) and the hero (which
 * reports it). Kept outside React so sections that mount late still read the right state.
 */

/** Download size of each room file in kB, so the number follows the real transfer. */
const FILES: Record<string, number> = {
  "room.glb": 692,
  "day-a.webp": 401,
  "day-b.webp": 226,
  "day-c.webp": 376,
  "day-d.webp": 43,
  "day-rug-bed.webp": 65,
  "day-rug-read.webp": 102,
  "exterior.webp": 184,
  "screen-left.webp": 13,
  "screen-right.webp": 11,
};
const FILES_TOTAL = Object.values(FILES).reduce((sum, size) => sum + size, 0);

/** Share of the bar: the still, then the 3D code, then the files. The last 6 are the first frame. */
const STILL = 6;
const CODE = 12;
const ASSETS = 76;

const listeners = new Set<() => void>();
const files = new Set<string>();
let still = false;
let code = false;
let loaded = false;
let entered = false;

const emit = () => listeners.forEach((listener) => listener());

export function subscribeHeroLoad(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 0 to 94 while loading. 100 only once the hero is really on screen behind the loader. */
export function heroProgress() {
  if (loaded) return 100;
  let size = 0;
  for (const name of files) size += FILES[name];
  return (still ? STILL : 0) + (code ? CODE : 0) + (size / FILES_TOTAL) * ASSETS;
}

export const heroStillLoaded = () => {
  still = true;
  emit();
};

export const heroCodeLoaded = () => {
  code = true;
  emit();
};

export const heroFileLoaded = (url: string) => {
  const name = url.split("?")[0].split("/").pop() ?? "";
  if (!url.includes("/models/room/") || !(name in FILES) || files.has(name)) return;
  files.add(name);
  emit();
};

/** The first frames are drawn, or the still is all this visitor gets. */
export const heroLoaded = () => {
  if (loaded) return;
  loaded = true;
  emit();
};

/** The loader has handed over to the page. */
export const enterPortfolio = () => {
  if (entered) return;
  entered = true;
  emit();
};

export const hasEntered = () => entered;
