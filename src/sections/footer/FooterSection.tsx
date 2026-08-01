"use client";

import Link from "next/link";
import { MagneticButton } from "@/components/common/MagneticButton";
import { navLinks, siteConfig, socials } from "@/constants/portfolio";

export function FooterSection() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-14 md:flex-row md:items-end md:justify-between">
        <div className="max-w-sm">
          <Link href="#home" className="inline-flex items-center gap-3" data-cursor="Home" aria-label="Home">
            <span className="grid size-10 place-items-center rounded-[10px] bg-[var(--ink)] font-display text-xs font-bold tracking-tight text-[var(--bg)]">
              AD
            </span>
            <span className="font-display text-2xl font-semibold text-[var(--ink)]">{siteConfig.brand}</span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Built with precision — Next.js, Motion, and a focus on clarity.
          </p>
          <div className="mt-6">
            <MagneticButton
              href="#contact"
              label="Hire Me"
              showArrow={false}
              cursorLabel="Hire"
              className="px-5 py-3 text-xs font-bold uppercase tracking-[0.18em]"
            />
          </div>
        </div>

        <div className="flex flex-col gap-6 sm:flex-row sm:gap-12">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--muted-soft)]">
              Navigate
            </p>
            <div className="mt-3 flex flex-col gap-2.5">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  data-cursor={link.title}
                  className="text-sm text-[var(--muted)] transition hover:text-[var(--ink)]"
                >
                  {link.title}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--muted-soft)]">
              Social
            </p>
            <div className="mt-3 flex flex-col gap-2.5">
              {socials.map((social) => (
                <Link
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor={social.label}
                  className="inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--ink)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={social.image}
                    alt=""
                    width={14}
                    height={14}
                    className="size-3.5 object-contain opacity-80"
                    loading="lazy"
                    decoding="async"
                  />
                  {social.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--border)]">
        <p className="mx-auto max-w-6xl px-6 py-5 text-xs text-[var(--muted-soft)]">
          © {year} {siteConfig.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
