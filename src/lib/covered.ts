/** Whether the city hides everything behind it, so the scene in orbit can stop drawing. */
let covered = false;
const listeners = new Set<() => void>();

export const isCovered = () => covered;

export function setCovered(next: boolean) {
  if (next === covered) return;
  covered = next;
  listeners.forEach((listener) => listener());
}

export function onCovered(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
