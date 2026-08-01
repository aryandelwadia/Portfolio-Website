"use client";

import { useEffect, useState } from "react";

/** True once the intro PageLoader has finished exiting. */
export function usePortfolioReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reveal = () => setReady(true);
    window.addEventListener("portfolio:ready", reveal);
    // Safety if the loader never mounts / event is missed
    const fallback = window.setTimeout(reveal, 6000);
    return () => {
      window.removeEventListener("portfolio:ready", reveal);
      window.clearTimeout(fallback);
    };
  }, []);

  return ready;
}
