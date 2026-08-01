"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { navLinks } from "@/constants/portfolio";
import { cn } from "@/lib/cn";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const reveal = () => setReady(true);
    window.addEventListener("portfolio:ready", reveal);

    const fallback = window.setTimeout(reveal, 5200);
    if (document.readyState === "complete") {
      window.setTimeout(reveal, 600);
    }

    return () => {
      window.removeEventListener("portfolio:ready", reveal);
      window.clearTimeout(fallback);
    };
  }, []);

  useEffect(() => {
    const sectionIds = navLinks.map((link) => link.href.replace("#", ""));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-30% 0px -50% 0px", threshold: [0.1, 0.35, 0.6] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="relative z-40 flex justify-center px-3 pt-3 md:px-5 md:pt-4">
      <AnimatePresence>
        {ready && (
          <motion.div
            className="w-full max-w-6xl"
            initial={{ opacity: 0, y: -28, scaleX: 0.28, borderRadius: 999 }}
            animate={{ opacity: 1, y: 0, scaleX: 1, borderRadius: 28 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav className="relative flex h-[64px] items-center justify-between gap-3 overflow-hidden rounded-[28px] border border-black/[0.06] bg-white px-3 shadow-[0_10px_40px_rgba(0,0,0,0.06)] md:h-[72px] md:gap-4 md:px-5">
              <Link
                href="#home"
                className="flex min-w-0 shrink-0 items-center gap-3"
                onClick={() => setOpen(false)}
                data-cursor="Home"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[var(--ink)] font-display text-[11px] font-bold tracking-tight !text-white md:size-10 md:text-xs">
                  AD
                </span>
                <span className="hidden truncate text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink)] lg:block">
                  Portfolio by <span className="font-bold">Aryan</span>
                </span>
              </Link>

              <div className="hidden flex-1 items-center justify-center gap-0.5 md:flex lg:gap-1">
                {navLinks.map((link) => {
                  const id = link.href.replace("#", "");
                  const isActive = active === id;
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      data-cursor={link.title}
                      className={cn(
                        "relative rounded-full px-2.5 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors duration-300 lg:px-3.5 lg:text-[12px] lg:tracking-[0.16em]",
                        isActive
                          ? "font-bold text-[var(--ink)]"
                          : "font-medium text-[var(--ink)]/45 hover:text-[var(--ink)]",
                      )}
                    >
                      {link.title}
                      {isActive && (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-x-2 -bottom-0.5 h-px bg-[var(--ink)] lg:inset-x-3"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                    </a>
                  );
                })}
              </div>

              <div className="hidden shrink-0 items-center md:flex">
                <a
                  href="#contact"
                  data-cursor="Hire"
                  className="inline-flex items-center justify-center rounded-full border border-[var(--ink)]/85 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--ink)] transition-colors duration-300 hover:bg-[var(--ink)] hover:!text-white lg:px-5"
                >
                  Hire Me
                </a>
              </div>

              <button
                aria-label="Toggle navigation menu"
                aria-expanded={open}
                className="relative z-50 grid size-10 place-items-center rounded-full border border-[var(--border)] text-[var(--ink)] md:hidden"
                onClick={() => setOpen((value) => !value)}
              >
                {open ? <X size={18} /> : <Menu size={18} />}
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-[var(--bg)] md:hidden"
          >
            {navLinks.map((link, index) => (
              <motion.a
                key={link.href}
                href={link.href}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setOpen(false)}
                className="font-display text-2xl font-semibold uppercase tracking-[0.12em] text-[var(--ink)]"
              >
                {link.title}
              </motion.a>
            ))}
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full border border-[var(--ink)] px-6 py-3 text-xs font-bold uppercase tracking-[0.18em]"
            >
              Hire Me
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
