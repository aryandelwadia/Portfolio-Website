/** Scrolling counts as over once this long has passed without any. */
const QUIET_MS = 250;
/** Work is held back by one stretch of scrolling for this long at most. */
const PATIENCE_MS = 6000;

let last = -Infinity;
let since = -Infinity;

if (typeof window !== "undefined") {
  window.addEventListener(
    "scroll",
    () => {
      const now = performance.now();
      if (now - last > QUIET_MS) since = now;
      last = now;
    },
    { passive: true },
  );
}

export const scrolling = () => performance.now() - last < QUIET_MS;

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** Lets the page draw, and waits for a flight to land, before the next piece of heavy setup. */
export async function calm() {
  await wait(4);
  while (scrolling() && performance.now() - since < PATIENCE_MS) await wait(60);
}
