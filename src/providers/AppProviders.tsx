"use client";

import { ReactLenis } from "lenis/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { CustomCursor } from "@/components/effects/CustomCursor";
import { ScrollEffects } from "@/components/effects/ScrollEffects";
import { PageLoader } from "@/components/effects/PageLoader";
import { PaperBackground } from "@/components/effects/PaperBackground";
import { Navbar } from "@/components/layout/Navbar";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();

  const content = (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--fg)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-[var(--ink)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to content
      </a>
      <PaperBackground />
      <PageLoader />
      <CustomCursor />
      <ScrollEffects />
      <Navbar />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );

  if (reduced) {
    return content;
  }

  return (
    <ReactLenis root options={{ lerp: 0.12, duration: 1.05, smoothWheel: true }}>
      {content}
    </ReactLenis>
  );
}
