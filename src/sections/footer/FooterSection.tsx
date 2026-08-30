"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Archivo_Black } from "next/font/google";
import { CursorIgnore } from "@/components/effects/CursorIgnore";
import { navLinks, siteConfig, socials } from "@/constants/portfolio";

const footerFont = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
});

function useIstClock() {
  const format = () =>
    new Date().toLocaleTimeString("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => setTime(format());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return time;
}

export function FooterSection() {
  const year = new Date().getFullYear();
  const time = useIstClock();

  return (
    <CursorIgnore>
      <footer
        className={`${footerFont.className} relative h-[100vh] overflow-hidden rounded-t-[2.5rem] bg-[#3b82f6] px-6 pb-10 pt-24 text-neutral-950 md:rounded-t-[3.5rem] md:px-10 md:pb-12 md:pt-28`}
      >
        <div className="relative mx-auto flex h-full max-w-7xl flex-col">
          <div className="grid shrink-0 gap-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-20">
            <div>
              <h2
                data-parallax="slow"
                className="max-w-[14ch] text-[clamp(2.5rem,6.5vw,5.75rem)] uppercase leading-[0.88] tracking-[-0.05em]"
              >
                Powered by{" "}
                <span className="block text-transparent [-webkit-text-stroke:0.05em_#0a0a0a]">
                  curiosity
                </span>
                <span>
                  and bad{" "}
                  <span className="text-transparent [-webkit-text-stroke:0.05em_#0a0a0a]">
                    WiFi
                  </span>
                  .
                </span>
              </h2>

              <div
                data-parallax="medium"
                className="mt-10 flex flex-wrap items-center gap-4 md:mt-14"
              >
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="text-[clamp(0.95rem,2vw,1.5rem)] uppercase leading-tight tracking-[-0.03em] transition hover:opacity-70"
                >
                  {siteConfig.email}
                </a>
                <Link
                  href="#contact"
                  aria-label="Go to contact"
                  className="grid size-12 shrink-0 place-items-center rounded-full border-[1.5px] border-current transition hover:bg-neutral-950 hover:text-white md:size-14"
                >
                  <ArrowUpRight size={22} strokeWidth={2.25} />
                </Link>
              </div>
            </div>

            <div
              data-parallax="drift"
              className="flex flex-wrap gap-10 uppercase tracking-[0.16em] sm:gap-14 lg:pt-2"
            >
              <div>
                <p className="text-[11px] opacity-55">Local time (IST)</p>
                <p className="mt-3 inline-flex items-center gap-2 text-sm md:text-base">
                  <span className="size-1.5 rounded-full bg-current" />
                  {time || "--:--:--"}
                </p>
              </div>
              <div>
                <p className="text-[11px] opacity-55">Socials</p>
                <ul className="mt-3 flex flex-col gap-2.5 text-sm md:text-base">
                  {socials.map((social) => (
                    <li key={social.label}>
                      <Link
                        href={social.href}
                        target="_blank"
                        rel="me noopener noreferrer"
                        className="transition hover:opacity-60"
                      >
                        {social.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[11px] opacity-55">Navigation</p>
                <ul className="mt-3 flex flex-col gap-2.5 text-sm md:text-base">
                  {navLinks.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} className="transition hover:opacity-60">
                        {link.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="relative mt-2 min-h-0 flex-1 [container-type:size]">
            <Link
              href="#home"
              aria-label="Home"
              data-parallax="slow"
              className="absolute bottom-0 right-0 inline-flex max-h-full items-end text-[min(80vw,100cqh)] uppercase leading-none tracking-[-0.08em]"
            >
              AD
              <span
                aria-hidden
                className="mb-[0.12em] ml-[0.05em] inline-block size-[0.22em] rounded-full bg-white"
              />
            </Link>
          </div>

          <p
            data-parallax="drift"
            className="pointer-events-none absolute bottom-0 left-0 text-[10px] uppercase tracking-[0.18em] opacity-70"
          >
            © {year} {siteConfig.name}. All rights reserved.
          </p>
        </div>
      </footer>
    </CursorIgnore>
  );
}
