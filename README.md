# Aryan Delawadia — Portfolio

Cinematic single-page portfolio built with Next.js App Router, Motion, GSAP scroll architecture, Lenis, Spline, and React Three Fiber.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Motion, Lenis, GSAP ScrollTrigger
- Spline (hero) + React Three Fiber + Drei (about globe)
- EmailJS contact form

## Design

White editorial portfolio — Swiss-inspired grid, typography-led hero, parallax scroll storytelling, electric blue accent.

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Configure EmailJS keys in `.env.local` so the contact form can send messages.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Browser test of the production build (run `npm run build` first) |

Every pull request runs these on GitHub (`.github/workflows/checks.yml`), plus a review of new dependencies.

## Content

Portfolio content lives in `src/constants/portfolio.ts`. Preserve projects, skills, experience, about copy, and social links when editing.
