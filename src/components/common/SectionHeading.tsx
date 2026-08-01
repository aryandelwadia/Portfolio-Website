"use client";

import { TextReveal } from "@/components/animations/TextReveal";
import { cn } from "@/lib/cn";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow: string;
  /** Single string, or one string per masked line */
  title: string | string[];
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(align === "center" && "mx-auto text-center", className)}
      data-parallax="slow"
    >
      <div
        className={cn(
          "inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted-soft)]",
          align === "center" && "justify-center",
        )}
      >
        <span className="accent-dot" />
        <TextReveal text={eyebrow} as="span" split="chars" delay={0} />
      </div>

      <TextReveal
        text={title}
        as="h2"
        split="lines"
        delay={0.15}
        className="mt-5 max-w-3xl font-display text-3xl font-semibold leading-[1.05] tracking-tight text-[var(--ink)] md:text-5xl"
      />

      {description && (
        <TextReveal
          text={description}
          as="p"
          split="words"
          delay={0.45}
          className={cn(
            "mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)]",
            align === "center" && "mx-auto",
          )}
        />
      )}
    </div>
  );
}
