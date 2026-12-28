"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { MagneticShell } from "@/components/common/MagneticButton";
import { CursorIgnore } from "@/components/effects/CursorIgnore";
import { MarqueeTrack } from "@/components/ui/MarqueeTrack";
import { SweepLink } from "@/components/ui/SweepLink";
import { UnderlineMetaLink } from "@/components/ui/UnderlineMetaLink";
import { navLinks, profile, siteConfig, socials } from "@/constants/portfolio";
import { usePortfolioReady } from "@/hooks/usePortfolioReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const istParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function formatIstClock(date: Date) {
  const parts = istParts.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "00";
  const hour = String(Number(get("hour")));
  return `${hour}H:${get("minute")}M:${get("second")}S`;
}

function IstClock() {
  const [time, setTime] = useState(() => formatIstClock(new Date()));

  useEffect(() => {
    const tick = () => setTime(formatIstClock(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      className="relative z-50 justify-self-end"
      aria-live="polite"
      aria-label={`India Standard Time ${time}`}
    >
      <p className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[10px] font-medium uppercase tracking-[0.02em] text-white/90 tabular-nums sm:gap-2 sm:text-[11px] sm:tracking-[0.06em] md:text-[12px]">
        <span
          className="breathe size-1.5 shrink-0 rounded-full bg-[var(--accent)]"
          aria-hidden
        />
        <span>IST / {time}</span>
      </p>
    </div>
  );
}

/** Two-line hamburger → X */
function MenuIcon({ open }: { open: boolean }) {
  return (
    <span className="relative block size-[14px]" aria-hidden>
      <span
        className={cn(
          "absolute left-0 block h-[1.5px] w-full origin-center bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open ? "top-[6px] rotate-45" : "top-[3px] rotate-0",
        )}
      />
      <span
        className={cn(
          "absolute left-0 block h-[1.5px] w-full origin-center bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open ? "top-[6px] -rotate-45" : "top-[9px] rotate-0",
        )}
      />
    </span>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const ready = usePortfolioReady();
  const reduced = useReducedMotion();
  const lenis = useLenis();
  const [surface, setSurface] = useState<"light" | "dark">("dark");
  const dark = surface === "dark";
  const year = new Date().getFullYear();

  useEffect(() => {
    let bands: NodeListOf<HTMLElement> | null = null;
    let raf = 0;
    let scheduled = false;

    const syncFromBands = () => {
      scheduled = false;
      raf = 0;
      bands ??= document.querySelectorAll<HTMLElement>(".theme-surface[data-theme]");
      const sampleY = 48;
      let nextSurface: "light" | "dark" = "dark";

      for (const band of bands) {
        const rect = band.getBoundingClientRect();
        if (rect.top <= sampleY && rect.bottom > sampleY) {
          nextSurface = band.dataset.theme === "dark" ? "dark" : "light";
        }
      }

      setSurface((prev) => (prev === nextSurface ? prev : nextSurface));
      document.documentElement.dataset.surface = nextSurface;
    };

    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      raf = requestAnimationFrame(syncFromBands);
    };

    const invalidateBands = () => {
      bands = null;
      schedule();
    };

    syncFromBands();
    window.addEventListener("resize", invalidateBands);

    // Prefer Lenis when active; otherwise native scroll. One listener path only.
    if (!reduced && lenis) {
      lenis.on("scroll", schedule);
    } else {
      window.addEventListener("scroll", schedule, { passive: true });
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", invalidateBands);
      window.removeEventListener("scroll", schedule);
      lenis?.off("scroll", schedule);
    };
  }, [lenis, reduced]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) lenis?.stop();
    else lenis?.start();
    return () => {
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [open, lenis]);

  useEffect(() => {
    if (!open) setHoveredNav(null);
  }, [open]);

  const closeMenu = () => setOpen(false);

  /** Circle expands from the centered MENU button, then content reveals. */
  const expandDuration = reduced ? 0 : 0.9;
  const contentDelay = reduced ? 0 : 0.75;
  const easeOut = [0.22, 1, 0.36, 1] as const;

  const hoveredLink = hoveredNav
    ? navLinks.find((l) => l.href.replace("#", "") === hoveredNav)
    : null;
  const watermark = hoveredLink?.title.toUpperCase() ?? "";

  return (
    <>
      <div className="h-[76px] shrink-0 md:h-[88px]" aria-hidden />

      <AnimatePresence>
        {open && (
          <motion.div
            key="menu-overlay"
            initial={{ clipPath: "circle(0% at 50% 3.75rem)" }}
            animate={{ clipPath: "circle(160% at 50% 3.75rem)" }}
            exit={{
              clipPath: "circle(0% at 50% 3.75rem)",
              transition: {
                duration: expandDuration * 0.75,
                ease: easeOut,
                delay: reduced ? 0 : 0.12,
              },
            }}
            transition={{ duration: expandDuration, ease: easeOut }}
            className={cn(
              "fixed inset-0 z-[35] overflow-hidden",
              dark ? "bg-[#0a0a0a]" : "bg-[#e9e9eb]",
            )}
          >
            {/* Giant marquee title — only while a link is hovered */}
            <AnimatePresence>
              {watermark && (
                <motion.div
                  key={watermark}
                  aria-hidden
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: easeOut }}
                  className="pointer-events-none absolute inset-0 flex items-center overflow-hidden"
                >
                  <MarqueeTrack speed="fast" className="gap-[0.12em]">
                    {Array.from({ length: 2 }).map((_, copy) => (
                      <p
                        key={copy}
                        className={cn(
                          "whitespace-nowrap pr-[0.12em] font-display text-[min(28vw,14rem)] font-bold leading-none tracking-[-0.06em]",
                          dark ? "text-white/[0.06]" : "text-black/[0.06]",
                        )}
                      >
                        {`${watermark} ${watermark} ${watermark} ${watermark}`}
                      </p>
                    ))}
                  </MarqueeTrack>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative mx-auto flex h-full max-w-6xl flex-col px-6 pb-8 pt-28 md:px-10 lg:px-12">
              <div className="flex flex-1 flex-col justify-center lg:flex-row lg:items-center lg:justify-between lg:gap-16">
                <CursorIgnore as="nav" className="flex flex-col gap-1 md:gap-1.5" aria-label="Primary">
                  {navLinks.map((link, index) => (
                    <motion.div
                      key={link.href}
                      initial={reduced ? false : { opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{
                        opacity: 0,
                        y: 12,
                        transition: { duration: 0.2, delay: 0 },
                      }}
                      transition={{
                        delay: contentDelay + index * 0.07,
                        duration: 0.7,
                        ease: easeOut,
                      }}
                    >
                      <SweepLink
                        href={link.href}
                        label={link.title}
                        index={index + 1}
                        onClick={closeMenu}
                        onHoverChange={(hovered) =>
                          setHoveredNav(hovered ? link.href.replace("#", "") : null)
                        }
                        className="text-[clamp(2.4rem,8vw,5.25rem)] leading-[0.95]"
                        mutedClassName={dark ? "text-white/30" : "text-[#0a0a0a]/28"}
                      />
                    </motion.div>
                  ))}
                </CursorIgnore>

                <CursorIgnore
                  as="div"
                  className="mt-12 flex flex-col gap-8 lg:mt-0 lg:max-w-xs lg:gap-10"
                >
                  <motion.aside
                    initial={reduced ? false : { opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{
                      opacity: 0,
                      transition: { duration: 0.2, delay: 0 },
                    }}
                    transition={{
                      delay: contentDelay + 0.28,
                      duration: 0.7,
                      ease: easeOut,
                    }}
                    className="flex flex-col items-end gap-8 text-right lg:gap-10"
                  >
                    <div className="flex w-full flex-col items-end">
                      <p
                        className={cn(
                          "font-mono text-[10px] font-medium uppercase tracking-[0.28em]",
                          dark ? "text-white/35" : "text-[#0a0a0a]/35",
                        )}
                      >
                        Say hello
                      </p>
                      <UnderlineMetaLink
                        href={`mailto:${siteConfig.email}`}
                        className={cn(
                          "mt-3 font-display text-xl font-medium tracking-tight md:text-2xl",
                          dark ? "text-white" : "text-[#0a0a0a]",
                        )}
                      >
                        {siteConfig.email}
                      </UnderlineMetaLink>
                    </div>

                    <div className="flex w-full flex-col items-end">
                      <p
                        className={cn(
                          "font-mono text-[10px] font-medium uppercase tracking-[0.28em]",
                          dark ? "text-white/35" : "text-[#0a0a0a]/35",
                        )}
                      >
                        Connect
                      </p>
                      <div className="mt-3 flex flex-col items-end gap-2">
                        {socials.map((social) => (
                          <UnderlineMetaLink
                            key={social.label}
                            href={social.href}
                            target="_blank"
                            rel="me noopener noreferrer"
                            className={cn(
                              "font-mono text-[11px] font-medium uppercase tracking-[0.18em]",
                              dark ? "text-white/55" : "text-[#0a0a0a]/55",
                            )}
                          >
                            {social.label}
                          </UnderlineMetaLink>
                        ))}
                      </div>
                    </div>

                    <div className="flex w-full flex-col items-end">
                      <p
                        className={cn(
                          "font-mono text-[10px] font-medium uppercase tracking-[0.28em]",
                          dark ? "text-white/35" : "text-[#0a0a0a]/35",
                        )}
                      >
                        Based in
                      </p>
                      <p
                        className={cn(
                          "mt-3 font-mono text-[11px] uppercase tracking-[0.14em]",
                          dark ? "text-white/70" : "text-[#0a0a0a]/70",
                        )}
                      >
                        {profile.location}
                      </p>
                    </div>
                  </motion.aside>
                </CursorIgnore>
              </div>

              <motion.div
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: contentDelay + 0.45, duration: 0.6 }}
                className={cn(
                  "mt-auto flex items-center justify-between border-t pt-5 font-mono text-[10px] uppercase tracking-[0.16em]",
                  dark ? "border-white/10 text-white/30" : "border-black/10 text-[#0a0a0a]/35",
                )}
              >
                <span>
                  © {year} {siteConfig.name}
                </span>
                <span className="flex gap-4">
                  <span>Portfolio</span>
                  <span>{siteConfig.brand}</span>
                </span>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.header
        className="fixed inset-x-0 top-0 z-40 flex justify-center px-5 pt-3 mix-blend-difference md:px-8 md:pt-4"
      >
        <AnimatePresence>
          {ready && (
            <motion.div
              className="w-full"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <nav className="relative grid h-[64px] grid-cols-[1fr_auto_1fr] items-center bg-transparent text-white md:h-[72px]">
                <Link
                  href="#home"
                  className="relative z-50 justify-self-start rounded-full px-3 py-2.5 md:px-4 md:py-3"
                  onClick={closeMenu}
                  data-cursor="Home"
                  aria-label="Home"
                >
                  <span className="inline-flex items-end gap-1.5 font-mono text-lg font-medium leading-none tracking-tight md:text-xl">
                    AD
                    <span
                      className="mb-[2px] inline-block size-[6px] shrink-0 bg-[var(--accent)] md:mb-[2.5px] md:size-[7px]"
                      aria-hidden
                    />
                  </span>
                </Link>

                <MagneticShell className="relative z-50 justify-self-center" strength={0.7}>
                  <button
                    type="button"
                    aria-label={open ? "Close menu" : "Open menu"}
                    aria-expanded={open}
                    className="inline-flex size-[4.75rem] items-center justify-center gap-2 rounded-full font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-white md:size-[5.25rem] md:text-[12px]"
                    onClick={() => setOpen((value) => !value)}
                    data-cursor={open ? "Close" : "Menu"}
                  >
                    <span>{open ? "Close" : "Menu"}</span>
                    <MenuIcon open={open} />
                  </button>
                </MagneticShell>

                <IstClock />
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
