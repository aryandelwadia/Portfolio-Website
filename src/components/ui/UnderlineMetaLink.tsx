"use client";

import { CURSOR_IGNORE_ATTR } from "@/lib/cursor";
import { cn } from "@/lib/cn";

type UnderlineMetaLinkProps = {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  target?: string;
  rel?: string;
  /** Skip custom cursor morph (default true) */
  ignoreCursor?: boolean;
};

/**
 * Right-aligned meta link: accent color + underline that grows right → left on hover.
 *
 * @example
 * <UnderlineMetaLink href="mailto:hi@example.com">hi@example.com</UnderlineMetaLink>
 */
export function UnderlineMetaLink({
  href,
  children,
  className,
  onClick,
  target,
  rel,
  ignoreCursor = true,
}: UnderlineMetaLinkProps) {
  return (
    <a
      href={href}
      target={target}
      rel={rel}
      onClick={onClick}
      {...(ignoreCursor ? { [CURSOR_IGNORE_ATTR]: "" } : {})}
      className={cn(
        "relative inline-block transition-colors duration-300",
        "hover:text-[var(--accent)]",
        "after:absolute after:right-0 after:bottom-0 after:h-px after:w-0 after:bg-[var(--accent)]",
        "after:transition-[width] after:duration-300 after:ease-[cubic-bezier(0.22,1,0.36,1)]",
        "hover:after:w-full",
        className,
      )}
    >
      {children}
    </a>
  );
}
