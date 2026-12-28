import { useMediaQuery } from "@/hooks/useMediaQuery";

/** The 3D journey, on every screen size. Matches `motion-safe:` in the styles; without it the copy stands with stills. */
export const useCinematic = () => useMediaQuery("(prefers-reduced-motion: no-preference)");
