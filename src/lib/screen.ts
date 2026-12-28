/** The form field being typed in on a touch screen, whose keyboard moves the page about to keep it in view. */
export function typingField() {
  const field = document.activeElement;
  return field instanceof HTMLElement && field.matches("input, textarea") && window.matchMedia("(pointer: coarse)").matches ? field : null;
}

let side: MediaQueryList | null = null;

/** Whether the copy stands beside the scene instead of above it. Same query as the `side:` variant in globals.css. */
export const isSide = () => {
  side ??= window.matchMedia("(min-width: 1024px), ((orientation: landscape) and (max-height: 500px))");
  return side.matches;
};

let probe: HTMLElement | null = null;
let height = 0;

/**
 * Height of one screen of scrolling, the same as 100svh in the styles. window.innerHeight will not do:
 * on phones it changes whenever the address bar slides away, which would move every stop.
 */
export function screenHeight() {
  if (!probe) {
    probe = document.createElement("div");
    probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
    document.body.append(probe);
    // Capture, so the new height is known before any other listener asks for it.
    window.addEventListener("resize", () => (height = 0), true);
  }
  height ||= probe.offsetHeight || window.innerHeight;
  return height;
}
