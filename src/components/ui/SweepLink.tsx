"use client";

import { useState } from "react";
import { CURSOR_IGNORE_ATTR } from "@/lib/cursor";
import { cn } from "@/lib/cn";

type SweepLinkProps = {
  href: string;
  label: string;
  /** 1-based index shown as (01) on hover */
  index?: number;
  showArrow?: boolean;
  className?: string;
  mutedClassName?: string;
  accentClassName?: string;
  onClick?: () => void;
  onHoverChange?: (hovered: boolean) => void;
  /** Skip custom cursor morph (default true — intended for menu-style links) */
  ignoreCursor?: boolean;
  target?: string;
  rel?: string;
};

/**
 * Text link with an accent color that sweeps left → right on hover.
 * Reusable anywhere you want this treatment without the morphing cursor pill.
 *
 * @example
 * <SweepLink href="#about" label="About" index={2} onHoverChange={setHovered} />
 */
export function SweepLink({
  href,
  label,
  index,
  showArrow = true,
  className,
  mutedClassName,
  accentClassName = "text-[var(--accent)]",
  onClick,
  onHoverChange,
  ignoreCursor = true,
  target,
  rel,
}: SweepLinkProps) {
  const [hovered, setHovered] = useState(false);
  const num = index != null ? String(index).padStart(2, "0") : null;

  const setHover = (next: boolean) => {
    setHovered(next);
    onHoverChange?.(next);
  };

  return (
    <a
      href={href}
      target={target}
      rel={rel}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      {...(ignoreCursor ? { [CURSOR_IGNORE_ATTR]: "" } : {})}
      className={cn(
        "group relative inline-flex items-center gap-3 font-display font-semibold leading-[0.95] tracking-[-0.03em] md:gap-4",
        mutedClassName,
        className,
      )}
    >
      {num && (
        <span
          className={cn(
            "font-mono text-[10px] font-medium uppercase tracking-[0.14em] transition-opacity duration-300 md:text-[11px]",
            accentClassName,
            hovered ? "opacity-100" : "opacity-0",
          )}
        >
          ({num})
        </span>
      )}

      <span className="relative inline-block">
        <span>{label}</span>
        <span
          aria-hidden
          className={cn(
            "absolute left-0 top-0 overflow-hidden whitespace-nowrap transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            accentClassName,
            hovered ? "w-full" : "w-0",
          )}
        >
          {label}
        </span>
      </span>

      {showArrow && (
        <span
          className={cn(
            "text-[0.35em] leading-none transition-all duration-300",
            accentClassName,
            hovered ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0",
          )}
          aria-hidden
        >
          →
        </span>
      )}
    </a>
  );
}
