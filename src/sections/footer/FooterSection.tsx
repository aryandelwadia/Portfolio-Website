import Link from "next/link";
import { navLinks, siteConfig, socials } from "@/constants/portfolio";

export function FooterSection() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-14 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-2xl font-semibold text-[var(--ink)]">{siteConfig.brand}</p>
          <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
            Built with precision — Next.js, Motion, and a focus on clarity.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-[var(--muted)]">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="transition hover:text-[var(--ink)]">
              {link.title}
            </a>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 text-sm text-[var(--muted)]">
          {socials.slice(0, 3).map((social) => (
            <Link key={social.label} href={social.href} className="transition hover:text-[var(--ink)]">
              {social.label}
            </Link>
          ))}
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
