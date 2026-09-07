"use client";

import { useEffect, useState } from "react";

/** True once the site intro (loader + signature) has finished. */
export function usePortfolioReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reveal = () => setReady(true);
    window.addEventListener("portfolio:ready", reveal);
    const fallback = window.setTimeout(reveal, 10000);
    return () => {
      window.removeEventListener("portfolio:ready", reveal);
      window.clearTimeout(fallback);
    };
  }, []);

  return ready;
}
