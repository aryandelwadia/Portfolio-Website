"use client";

import { techCloud } from "@/constants/portfolio";

export function MarqueeSection() {
  const items = [...techCloud, ...techCloud];

  return (
    <section aria-label="Tools" className="border-y border-[var(--border)] bg-white/60 py-6 overflow-hidden">
      <div className="marquee-track gap-10 px-6">
        {items.map((name, index) => (
          <span
            key={`${name}-${index}`}
            className="shrink-0 font-display text-sm font-semibold tracking-tight text-[var(--ink)]/45 md:text-base"
          >
            {name}
            <span className="ml-10 text-[var(--accent)]">/</span>
          </span>
        ))}
      </div>
    </section>
  );
}
