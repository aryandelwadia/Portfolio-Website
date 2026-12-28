import maps from "@/lib/phoneMaps.json";

const halved = new Set(maps);

/** A touch device with a small screen, whichever way it is held. Tablets and narrow windows do not count. */
export const isPhone = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(pointer: coarse)").matches &&
  Math.min(window.screen.width, window.screen.height) < 700;

/**
 * Phones get half-size pictures: at full size the journey needs over a gigabyte of graphics memory,
 * and Safari closes the page long before that. Made by scripts/phone-textures.mjs.
 */
export const mapUrl = (url: string) => (halved.has(url) && isPhone() ? url.replace(/[^/]+$/, "small/$&") : url);
