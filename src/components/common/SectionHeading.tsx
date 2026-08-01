import { cn } from "@/lib/cn";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "mx-auto text-center", className)}>
      <div
        className={cn(
          "inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted-soft)]",
          align === "center" && "justify-center",
        )}
      >
        <span className="accent-dot" />
        {eyebrow}
      </div>
      <h2 className="mt-5 max-w-3xl font-display text-3xl font-semibold leading-[1.05] tracking-tight text-[var(--ink)] md:text-5xl">
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)]",
            align === "center" && "mx-auto",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
