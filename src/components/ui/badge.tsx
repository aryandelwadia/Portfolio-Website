import { cn } from "@/lib/cn";

export function Badge({
  children,
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-medium tracking-wide text-[var(--muted)]",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
