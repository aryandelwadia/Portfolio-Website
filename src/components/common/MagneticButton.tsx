"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { useMagnetic } from "@/hooks/useMagnetic";

export function MagneticButton({
  href,
  label,
  variant = "primary",
  className,
}: {
  href: string;
  label: string;
  variant?: "primary" | "ghost";
  className?: string;
}) {
  const { ref, onPointerMove, onPointerLeave } = useMagnetic(0.28);

  return (
    <span
      ref={ref as React.RefObject<HTMLSpanElement>}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="inline-block will-change-transform transition-transform duration-200 ease-out"
    >
      <Link
        href={href}
        className={cn(
          "group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium transition-all duration-300 active:scale-[0.98]",
          variant === "primary"
            ? "bg-[var(--ink)] !text-white hover:bg-[var(--accent)] hover:!text-white"
            : "border border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--ink)]/30",
          className,
        )}
        data-cursor="Explore"
      >
        {label}
        <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Link>
    </span>
  );
}
