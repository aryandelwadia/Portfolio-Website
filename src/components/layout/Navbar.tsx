"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { navLinks, socials, siteConfig } from "@/constants/portfolio";
import { cn } from "@/lib/cn";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 24);
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-300",
        scrolled ? "border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-xl" : "border-transparent bg-transparent",
      )}
    >
      <div
        className="absolute inset-x-0 top-0 h-[2px] origin-left bg-[var(--accent)]"
        style={{ transform: `scaleX(${progress})` }}
      />
      <nav className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
        <Link href="#home" className="group flex items-center gap-3" onClick={() => setOpen(false)} data-cursor="Home">
          <span className="font-display text-base font-semibold tracking-tight text-[var(--ink)]">
            {siteConfig.brand}
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[var(--muted)] transition hover:text-[var(--ink)]"
              data-cursor={link.title}
            >
              {link.title}
            </a>
          ))}
        </div>

        <div className="hidden items-center justify-end gap-2 md:flex">
          {socials.slice(0, 3).map((social) => (
            <Link
              key={social.label}
              href={social.href}
              aria-label={social.label}
              className="grid size-9 place-items-center rounded-full border border-[var(--border)] bg-white transition hover:border-[var(--ink)]/25"
              data-cursor={social.label}
            >
              <Image src={social.image} alt="" width={16} height={16} className="rounded-sm" />
            </Link>
          ))}
        </div>

        <button
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          className="relative z-50 grid size-10 place-items-center rounded-full border border-[var(--border)] bg-white text-[var(--ink)] md:hidden"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-7 bg-[var(--bg)] font-display text-3xl font-semibold tracking-tight text-[var(--ink)] md:hidden"
          >
            {navLinks.map((link, index) => (
              <motion.a
                key={link.href}
                href={link.href}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setOpen(false)}
              >
                {link.title}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
