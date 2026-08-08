"use client";

import { MarqueeTrack } from "@/components/ui/MarqueeTrack";
import { cn } from "@/lib/cn";

type KeywordStyle = "plain" | "fill" | "outline";

type Keyword = {
  label: string;
  style?: KeywordStyle;
};

const TOP_ROW: Keyword[] = [
  { label: "Optimization" },
  { label: "Responsive", style: "fill" },
  { label: "Web Standards" },
  { label: "Accessibility", style: "outline" },
  { label: "Performance" },
  { label: "CI/CD", style: "fill" },
  { label: "Reliability" },
  { label: "DevOps", style: "outline" },
];

const BOTTOM_ROW: Keyword[] = [
  { label: "Cross-Browser" },
  { label: "Scalability", style: "outline" },
  { label: "Security" },
  { label: "Maintainability", style: "fill" },
  { label: "Testing" },
  { label: "Observability", style: "outline" },
  { label: "DX" },
  { label: "Ship Quality", style: "fill" },
];

function KeywordChip({ label, style = "plain" }: Keyword) {
  return (
    <span
      className={cn(
        "shrink-0 font-display text-[clamp(1.75rem,6.5vw,4.5rem)] font-bold uppercase leading-none tracking-[-0.04em]",
        style === "plain" && "px-2 text-white/75",
        style === "fill" && "mx-1 bg-[#d4d4d8] px-3 py-1 text-black sm:px-4 sm:py-1.5",
        style === "outline" &&
          "mx-1 border-[3px] border-[#d4d4d8] px-3 py-1 text-[#d4d4d8] sm:border-4 sm:px-4 sm:py-1.5",
      )}
    >
      {label}
    </span>
  );
}

function KeywordRow({
  items,
  direction,
  duration,
}: {
  items: Keyword[];
  direction: "forward" | "reverse";
  duration: number;
}) {
  const sequence = [...items, ...items];

  return (
    <div className="overflow-hidden py-2 sm:py-3">
      <MarqueeTrack
        direction={direction}
        speed="fast"
        duration={duration}
        className="items-center gap-4 sm:gap-6 md:gap-8"
      >
        {Array.from({ length: 2 }).map((_, copy) => (
          <div
            key={copy}
            className="flex items-center gap-4 sm:gap-6 md:gap-8"
            aria-hidden={copy === 1}
          >
            {sequence.map((item, index) => (
              <KeywordChip key={`${item.label}-${copy}-${index}`} {...item} />
            ))}
          </div>
        ))}
      </MarqueeTrack>
    </div>
  );
}

/**
 * Dual keyword bands — top L→R, bottom R→L — matching the stacked ticker look.
 */
export function KeywordMarquee({ className }: { className?: string }) {
  return (
    <div
      aria-label="Focus areas"
      className={cn("relative z-10 w-full overflow-hidden bg-black py-4 sm:py-6", className)}
    >
      {/* Top: slower L→R */}
      <KeywordRow items={TOP_ROW} direction="reverse" duration={52} />
      {/* Bottom: faster than top, slower than previous fast */}
      <KeywordRow items={BOTTOM_ROW} direction="forward" duration={36} />
    </div>
  );
}
