/** Attribute the custom cursor looks for to skip morph / snap / wiggle. */
export const CURSOR_IGNORE_ATTR = "data-cursor-ignore";

export function shouldIgnoreCursorTarget(el: HTMLElement | null | undefined) {
  if (!el) return true;
  return Boolean(el.closest(`[${CURSOR_IGNORE_ATTR}]`));
}
