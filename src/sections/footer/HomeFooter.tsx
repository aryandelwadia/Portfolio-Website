import { navLinks, siteConfig, socials } from "@/constants/portfolio";

const link =
  "inline-block py-0.5 text-white/85 underline decoration-transparent underline-offset-4 transition-colors hover:text-white hover:decoration-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

/** The end of the journey: back in the room, with the sun up. */
export function HomeFooter() {
  return (
    <footer className="pointer-events-auto relative pb-8 pt-10 md:motion-safe:mt-auto md:motion-safe:pb-9 md:motion-safe:pt-0">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="max-w-[17ch] font-display text-[clamp(2.5rem,min(4.4vw,8vh),4.25rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-white">
            Powered by curiosity and bad WiFi.
          </h2>
          <a
            href={`mailto:${siteConfig.email}`}
            className="mt-5 inline-block text-lg text-white underline decoration-white/40 underline-offset-[6px] transition-colors hover:decoration-white md:text-xl"
          >
            {siteConfig.email}
          </a>
        </div>
        <div className="flex gap-14 text-[0.9375rem]">
          <nav aria-label="Social profiles">
            <ul className="space-y-1">
              {socials.map((social) => (
                <li key={social.label}>
                  <a href={social.href} target="_blank" rel="me noopener noreferrer" className={link}>
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Footer">
            <ul className="grid grid-flow-col grid-rows-3 gap-x-8 gap-y-1">
              {navLinks.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className={link}>
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <p className="mt-8 text-sm text-white/75">
        © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
      </p>
    </footer>
  );
}
