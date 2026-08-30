import type { Metadata } from "next";
import Link from "next/link";
import { navLinks, siteConfig } from "@/constants/portfolio";

export const metadata: Metadata = {
  title: "Page not found",
  description: `That page does not exist on ${siteConfig.name}'s portfolio. Head home or jump to a section.`,
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-5xl flex-col justify-center px-6 py-24">
      <p className="font-mono text-xs uppercase tracking-[0.22em] text-white/45">404</p>
      <h1 className="mt-4 font-display text-[clamp(2.75rem,8vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-white">
        Page not found
      </h1>
      <p className="mt-6 max-w-xl text-base leading-relaxed text-white/60 md:text-lg">
        This URL is not part of {siteConfig.name}&apos;s portfolio. Use the links below to get back
        to work, projects, or contact.
      </p>
      <nav aria-label="Helpful links" className="mt-10 flex flex-wrap gap-3">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={`/${link.href}`}
            className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/80 transition hover:border-white/50 hover:text-white"
          >
            {link.title}
          </Link>
        ))}
      </nav>
    </section>
  );
}
