"use client";

import { useSyncExternalStore } from "react";
import { hasEntered, subscribeHeroLoad } from "@/lib/heroLoad";

/** True once the loader has handed over to the page. */
export function usePortfolioReady() {
  return useSyncExternalStore(subscribeHeroLoad, hasEntered, () => false);
}
