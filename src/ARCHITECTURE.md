# Architecture notes

## Information architecture
Single cinematic scroll page at `/`. Hash navigation: `#home`, `#about`, `#projects`, `#skills`, `#experience`, `#contact`.

## Visual system
Light editorial theme — paper white (`#FAFAF8`), ink (`#0A0A0A`), electric blue accent (`#2563EB`). Typography-led hero. No portrait. No 3D beside the name.

## Content
All portfolio copy lives in `src/constants/portfolio.ts` with types in `src/types/portfolio.ts`.

## Motion stack
- **Motion** — micro-interactions, section fades, text reveals
- **Lenis** — smooth scrolling (disabled when `prefers-reduced-motion`)
- **GSAP ScrollTrigger** — parallax (`data-parallax`), project image scrub
- **Custom cursor** — dark dot/ring on light backgrounds; fine pointers only

## 3D
Ambient ribbon/glass scene mounts **behind Projects only** via `ProjectsAmbient` (desktop, motion-OK). Hero has no WebGL.

## Forms
Contact uses EmailJS through `src/lib/email.ts` and the three `NEXT_PUBLIC_*` env vars.
