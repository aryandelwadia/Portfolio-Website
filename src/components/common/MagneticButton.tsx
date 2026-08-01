"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { useMagnetic } from "@/hooks/useMagnetic";

const baseClass =
  "group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium transition-all duration-300 active:scale-[0.98]";

const variants = {
  primary:
    "bg-[var(--ink)] text-[var(--bg)] hover:bg-[var(--accent)] hover:!text-white",
  ghost:
    "border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--ink)] hover:border-[var(--ink)]/30",
  outline:
    "border border-[var(--ink)]/85 bg-transparent text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)]",
} as const;

type Variant = keyof typeof variants;

type MagneticShellProps = {
  children: React.ReactNode;
  strength?: number;
  className?: string;
};

/** Shared magnetic pull used by View Projects and other CTAs */
export function MagneticShell({ children, strength = 0.28, className }: MagneticShellProps) {
  const { ref, onPointerMove, onPointerLeave } = useMagnetic(strength);

  return (
    <span
      ref={ref as React.RefObject<HTMLSpanElement>}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn(
        "inline-block will-change-transform transition-transform duration-200 ease-out",
        className,
      )}
    >
      {children}
    </span>
  );
}

type CommonProps = {
  label: string;
  variant?: Variant;
  className?: string;
  showArrow?: boolean;
  icon?: React.ReactNode;
  cursorLabel?: string;
};

type LinkProps = CommonProps & {
  href: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  type?: never;
  disabled?: never;
};

type ButtonProps = CommonProps & {
  href?: undefined;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
  target?: never;
  rel?: never;
};

export function MagneticButton(props: LinkProps | ButtonProps) {
  const {
    label,
    variant = "primary",
    className,
    showArrow = true,
    icon,
    cursorLabel = "Explore",
  } = props;

  const classes = cn(baseClass, variants[variant], className);

  const content = (
    <>
      {icon}
      {label}
      {showArrow && (
        <ArrowUpRight
          size={16}
          className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      )}
    </>
  );

  if ("href" in props && props.href) {
    return (
      <MagneticShell>
        <Link
          href={props.href}
          target={props.target}
          rel={props.rel}
          onClick={props.onClick}
          className={classes}
          data-cursor={cursorLabel}
        >
          {content}
        </Link>
      </MagneticShell>
    );
  }

  return (
    <MagneticShell className={cn(props.disabled && "pointer-events-none opacity-60")}>
      <button
        type={props.type ?? "button"}
        disabled={props.disabled}
        onClick={props.onClick}
        className={classes}
        data-cursor={cursorLabel}
      >
        {content}
      </button>
    </MagneticShell>
  );
}
