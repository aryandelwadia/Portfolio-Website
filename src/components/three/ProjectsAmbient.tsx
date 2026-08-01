"use client";

import dynamic from "next/dynamic";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const AmbientScene = dynamic(() => import("@/components/three/AmbientScene"), {
  ssr: false,
  loading: () => null,
});

export function ProjectsAmbient({ className }: { className?: string }) {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const reduced = useReducedMotion();

  if (!isDesktop || reduced) return null;

  return (
    <div className={cn("pointer-events-none absolute inset-0 -z-10 opacity-50", className)} aria-hidden>
      <AmbientScene />
    </div>
  );
}
