"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { Menu, X } from "lucide-react";
import { MagneticButton, MagneticShell } from "@/components/common/MagneticButton";
import { navLinks } from "@/constants/portfolio";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

/** Ignore tiny jitter; require a clearer direction change before toggling. */
const SCROLL_DELTA = 8;
/** Always keep the bar visible near the top of the page. */
const TOP_REVEAL = 56;

function navBandFor(id: string): HTMLElement | null {
  const section = document.getElementById(id);
  if (!section) return null;
  // Prefer the full ThemeBand (includes pin runway) so sticky stages stay active
  return section.closest<HTMLElement>(".theme-surface") ?? section;
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [navHover, setNavHover] = useState(false);
  const ready = usePortfolioReady();
  const reduced = useReducedMotion();
  const lenis = useLenis();
  const [active, setActive] = useState("home");
  const [surface, setSurface] = useState<"light" | "dark">("light");
  /** Black chrome only over dark bands; hover flips to white. */
  const dark = surface === "dark" && !navHover;
  const lastY = useRef(0);

  useEffect(() => {
    const sectionIds = navLinks.map((link) => link.href.replace("#", ""));

    const syncFromBands = () => {
      const sampleY = 48;
      const bands = document.querySelectorAll<HTMLElement>(".theme-surface[data-theme]");
      let nextSurface: "light" | "dark" = "light";
      let current = sectionIds[0] ?? "home";
      const focusY = window.innerHeight * 0.32;

      for (const band of bands) {
        const rect = band.getBoundingClientRect();
        if (rect.top <= sampleY && rect.bottom > sampleY) {
          nextSurface = band.dataset.theme === "dark" ? "dark" : "light";
        }
      }

      for (const id of sectionIds) {
        const band = navBandFor(id);
        if (!band) continue;
        const rect = band.getBoundingClientRect();
        if (rect.top <= focusY && rect.bottom > focusY) {
          current = id;
        }
      }

      setSurface((prev) => (prev === nextSurface ? prev : nextSurface));
      setActive((prev) => (prev === current ? prev : current));
      document.documentElement.dataset.surface = nextSurface;
    };

    syncFromBands();
    window.addEventListener("scroll", syncFromBands, { passive: true });
    window.addEventListener("resize", syncFromBands);

    if (!reduced && lenis) {
      lenis.on("scroll", syncFromBands);
    }

    return () => {
      window.removeEventListener("scroll", syncFromBands);
      window.removeEventListener("resize", syncFromBands);
      lenis?.off("scroll", syncFromBands);
    };
  }, [lenis, reduced]);

  useEffect(() => {
    lastY.current = window.scrollY;

    const applyScroll = (y: number) => {
      if (open) {
        setHidden(false);
        lastY.current = y;
        return;
      }

      const delta = y - lastY.current;

      if (y <= TOP_REVEAL) {
        setHidden(false);
      } else if (delta > SCROLL_DELTA) {
        setHidden(true);
      } else if (delta < -SCROLL_DELTA) {
        setHidden(false);
      }

      lastY.current = y;
    };

    const onWindowScroll = () => applyScroll(window.scrollY);
    const onLenisScroll = (instance: { scroll: number }) => applyScroll(instance.scroll);

    window.addEventListener("scroll", onWindowScroll, { passive: true });
    if (!reduced && lenis) {
      lenis.on("scroll", onLenisScroll);
    }

    return () => {
      window.removeEventListener("scroll", onWindowScroll);
      lenis?.off("scroll", onLenisScroll);
    };
  }, [lenis, open, reduced]);

  useEffect(() => {
    if (hidden) setNavHover(false);
  }, [hidden]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
    {/* Preserve layout height now that the bar is fixed */}
    <div className="h-[76px] shrink-0 md:h-[88px]" aria-hidden />
    <motion.header
      className={cn(
        "fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3 md:px-5 md:pt-4",
        hidden && !open && "pointer-events-none",
      )}
      initial={false}
      animate={{ y: hidden && !open ? "-120%" : 0 }}
      transition={{
        duration: reduced ? 0 : 0.35,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <AnimatePresence>
        {ready && (
          <motion.div
            className="w-full max-w-6xl"
            initial={{ opacity: 0, y: -28, scaleX: 0.28, borderRadius: 999 }}
            animate={{ opacity: 1, y: 0, scaleX: 1, borderRadius: 28 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav
              onMouseEnter={() => setNavHover(true)}
              onMouseLeave={() => setNavHover(false)}
              className={cn(
                "relative flex h-[64px] items-center justify-between gap-3 overflow-hidden rounded-[28px] px-3 backdrop-blur-xl transition-[background-color,border-color,box-shadow,color] duration-300 md:h-[72px] md:gap-4 md:px-5",
                dark
                  ? "border border-white/10 bg-[#141414]/92 shadow-[0_10px_40px_rgba(0,0,0,0.45)]"
                  : "border border-black/[0.06] bg-white/95 shadow-[0_10px_40px_rgba(0,0,0,0.06)]",
              )}
            >
              <Link
                href="#home"
                className="flex shrink-0 items-center"
                onClick={() => setOpen(false)}
                data-cursor="Home"
                aria-label="Home"
              >
                <span
                  className={cn(
                    "grid size-9 place-items-center rounded-[10px] font-display text-[11px] font-bold tracking-tight transition-colors duration-300 md:size-10 md:text-xs",
                    dark ? "bg-white !text-[#0a0a0a]" : "bg-[#0a0a0a] !text-white",
                  )}
                >
                  AD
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
                        dark
                          ? isActive
                            ? "font-bold text-white"
                            : "font-medium text-white/45 hover:text-white"
                          : isActive
                            ? "font-bold text-[#0a0a0a]"
                            : "font-medium text-[#0a0a0a]/45 hover:text-[#0a0a0a]",
                      )}
                    >
                      {link.title}
                      {isActive && (
                        <motion.span
                          layoutId="nav-active"
                          className={cn(
                            "absolute inset-x-2 -bottom-0.5 h-px lg:inset-x-3",
                            dark ? "bg-white" : "bg-[#0a0a0a]",
                          )}
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                    </a>
                  );
                })}
              </div>

              <div className="hidden shrink-0 items-center md:flex">
                <MagneticButton
                  href="#contact"
                  label="Hire Me"
                  variant="outline"
                  showArrow={false}
                  cursorLabel="Hire"
                  className={cn(
                    "px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] lg:px-5",
                    dark &&
                      "border-white/85 text-white hover:bg-white hover:!text-[#0a0a0a]",
                  )}
                />
              </div>

              <MagneticShell>
                <button
                  aria-label="Toggle navigation menu"
                  aria-expanded={open}
                  className={cn(
                    "relative z-50 grid size-10 place-items-center rounded-full border transition-all duration-300 active:scale-[0.98] md:hidden",
                    dark
                      ? "border-white/15 text-white"
                      : "border-black/10 text-[#0a0a0a]",
                  )}
                  onClick={() => setOpen((value) => !value)}
                  data-cursor="Menu"
                >
                  {open ? <X size={18} /> : <Menu size={18} />}
                </button>
              </MagneticShell>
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
            className={cn(
              "fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 md:hidden",
              surface === "dark" ? "bg-[#0a0a0a]" : "bg-[#e9e9eb]",
            )}
          >
            {navLinks.map((link, index) => (
              <motion.a
                key={link.href}
                href={link.href}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setOpen(false)}
                data-cursor={link.title}
                className={cn(
                  "font-display text-2xl font-semibold uppercase tracking-[0.12em]",
                  surface === "dark" ? "text-white" : "text-[#0a0a0a]",
                )}
              >
                {link.title}
              </motion.a>
            ))}
            <MagneticButton
              href="#contact"
              label="Hire Me"
              variant="outline"
              showArrow={false}
              cursorLabel="Hire"
              className={cn(
                "mt-2 px-6 py-3 text-xs font-bold uppercase tracking-[0.18em]",
                surface === "dark" &&
                  "border-white/85 text-white hover:bg-white hover:!text-[#0a0a0a]",
              )}
              onClick={() => setOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
    </>
  );
}
