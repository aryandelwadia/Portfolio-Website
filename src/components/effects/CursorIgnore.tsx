"use client";

import { CURSOR_IGNORE_ATTR } from "@/lib/cursor";
import { cn } from "@/lib/cn";

type CursorIgnoreProps = React.HTMLAttributes<HTMLElement> & {
  children: React.ReactNode;
  as?: "div" | "span" | "section" | "nav";
};

/**
 * Wrap any region where the custom cursor should stay idle
 * (no morph-to-button, no wiggle, no label snap).
 *
 * @example
 * <CursorIgnore>
 *   <nav>...</nav>
 * </CursorIgnore>
 */
export function CursorIgnore({
  children,
  className,
  as: Tag = "div",
  ...rest
}: CursorIgnoreProps) {
  return (
    <Tag className={cn(className)} {...{ [CURSOR_IGNORE_ATTR]: "" }} {...rest}>
      {children}
    </Tag>
  );
}
