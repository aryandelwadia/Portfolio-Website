/** Runs `task` once the page has not scrolled for a moment, so heavy setup never interrupts motion. */
export function whenStill(task: () => void, quiet = 350) {
  let timer = 0;
  const stop = () => {
    window.clearTimeout(timer);
    window.removeEventListener("scroll", wait);
  };
  const wait = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      stop();
      task();
    }, quiet);
  };
  window.addEventListener("scroll", wait, { passive: true });
  wait();
  return stop;
}
