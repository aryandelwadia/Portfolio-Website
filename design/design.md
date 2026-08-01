# Portfolio Design System

Reference for styling on **aryan-portfolio** — a white editorial single-page experience with alternating light/dark theme bands, magnetic CTAs, and pinned dark stages.

**Folder:** `design/`  
**Visual HTML:** [design.html](./design.html) (open in a browser)

Source of truth for tokens: `src/app/globals.css`  
Fonts: `src/app/layout.tsx`  
Page rhythm: `src/app/page.tsx`

---

## Design principles

- **Editorial, not dashboard** — one composition per viewport; avoid card grids in heroes.
- **Brand first** — AD mark + large Syne display names; accent blue for emphasis, not purple/cream clichés.
- **Light ↔ dark rhythm** — full-bleed `ThemeBand` surfaces alternate; dark bands may pin (sticky 100vh).
- **Motion with purpose** — TextReveal, magnetic buttons, Lenis smooth scroll; respect `prefers-reduced-motion`.
- **Fine-pointer cursor** — custom cursor on desktop; native cursor on touch (`pointer: coarse`).

---

## Color tokens

CSS variables swap under `[data-theme="light"]` / `[data-theme="dark"]`. Navbar also reads `html[data-surface]` for chrome over pinned stages.

### Light theme

| Token | Value | Usage |
|-------|--------|--------|
| `--bg` / `--paper` | `#e9e9eb` | Page / paper background |
| `--bg-elevated` | `#ffffff` | Cards, elevated surfaces |
| `--fg` / `--ink` | `#0a0a0a` | Primary text, filled buttons |
| `--muted` | `rgba(10,10,10,0.55)` | Body / supporting copy |
| `--muted-soft` | `rgba(10,10,10,0.42)` | Eyebrows, meta, captions |
| `--border` | `rgba(10,10,10,0.1)` | Hairlines, inputs, cards |
| `--panel` | `#f3f3f0` | Soft panel fills (images, chips) |
| `--accent` | `#2563eb` | Links emphasis, last name, dots |
| `--accent-soft` | `#3b82f6` | Softer accent accents |
| `--cursor-dot` | `#0a0a0a` | Custom cursor core |
| `--cursor-ring` | `rgba(10,10,10,0.35)` | Cursor ring |
| `--cursor-fill` | `rgba(255,255,255,0.4)` | Cursor label fill |

### Dark theme

| Token | Value | Usage |
|-------|--------|--------|
| `--bg` / `--paper` | `#0a0a0a` | Stage background |
| `--bg-elevated` | `#141414` | Cards on dark |
| `--fg` / `--ink` | `#f4f4f5` | Primary text |
| `--muted` | `rgba(244,244,245,0.62)` | Supporting copy |
| `--muted-soft` | `rgba(244,244,245,0.42)` | Meta / eyebrows |
| `--border` | `rgba(255,255,255,0.12)` | Borders |
| `--panel` | `#161616` | Panels |
| `--accent` | `#3b82f6` | Accent (slightly brighter) |
| `--accent-soft` | `#60a5fa` | Soft accent |
| `--cursor-dot` | `#f4f4f5` | Cursor core |
| `--cursor-ring` | `rgba(244,244,245,0.4)` | Cursor ring |
| `--cursor-fill` | `rgba(10,10,10,0.35)` | Cursor label fill |

### Fixed / special

| Use | Value |
|-----|--------|
| Selection | `background: rgba(37,99,235,0.18)` · `color: var(--ink)` |
| Focus ring | `2px solid var(--accent)`, offset `3px` |
| Theme color (viewport meta) | `#e9e9eb` |
| AD logo (light chrome) | fill `#0a0a0a`, type white |
| AD logo (dark chrome / surface) | fill white, type `#0a0a0a` |
| Navbar light | `bg-white/95`, border `black/6`, shadow soft |
| Navbar dark | `bg-[#141414]/88`, border `white/10`, blur |

**Contrast rule for ink-filled buttons:** use `text-[var(--bg)]` on `bg-[var(--ink)]` so labels stay readable on both themes (never hardcode `text-white` on ink fills).

---

## Typography

### Fonts (Google Fonts via `next/font`)

| Role | Family | CSS variable | Class |
|------|--------|--------------|--------|
| Body | **Outfit** | `--font-body` | default on `body` |
| Display | **Syne** | `--font-display` | `.font-display` |

Fallbacks: `ui-sans-serif, system-ui, sans-serif`.

### Scale & usage

| Role | Classes / sizes | Notes |
|------|-----------------|--------|
| Hero name | `text-[clamp(3.2rem,10vw,7.5rem)]` · `lg:text-[clamp(3rem,7vw,6.75rem)]` | Syne · `font-semibold` · `leading-[1.02]` · `tracking-[-0.04em]` |
| Hero last name | same + `text-[var(--accent)]` | Accent blue |
| Section H2 | `text-3xl md:text-5xl` · `font-display` · `font-semibold` · `leading-[1.05]` · `tracking-tight` | Max width `max-w-3xl` |
| Project / card H3 | `text-3xl md:text-4xl` or `text-xl` (timeline) | Display |
| Modal title | `text-2xl md:text-3xl` | Display |
| Body / description | `text-base` · `leading-relaxed` · `text-[var(--muted)]` · `max-w-xl` | |
| Hero headline | `text-lg md:text-xl` · `leading-relaxed` | |
| Project summary | `text-sm md:text-base` · `leading-7` | |
| Eyebrow / meta | `text-xs` · `font-medium` · `uppercase` | Tracking below |
| Micro labels | `text-[10px]` or `text-[11px]` | Nav, scroll cue, footer columns |
| Button label | `text-sm font-medium` | Hire Me often `text-[11px]` / `text-xs` uppercase |
| Badge | `text-xs font-medium tracking-wide` | |

### Letter-spacing (uppercase)

| Context | Tracking |
|---------|----------|
| Hero eyebrow | `0.24em` |
| Scroll cue | `0.28em` |
| Section eyebrow | `0.22em` |
| Project type / modal H4 | `0.18em` |
| Form labels | `0.16em` |
| Nav links | `0.14em`–`0.16em` |
| Hire Me / CTA uppercase | `0.18em` |
| Footer column titles | `0.22em` |

---

## Layout & spacing

### Page shell

| Token | Value |
|-------|--------|
| Content max width | `max-w-6xl` (`72rem`) |
| Horizontal padding | `px-6` |
| Section scroll offset | `scroll-mt-28` (clears fixed nav) |
| Main column (hero text) | `max-w-2xl` · `md:max-w-[58%]` · `lg:max-w-[55%]` |
| Description max | `max-w-xl` |
| Brand / footer blurb | `max-w-sm` |

### Section vertical rhythm

| Section | Padding |
|---------|---------|
| Hero | `py-10 md:py-14`, min-height `calc(100svh - 5rem)` |
| About / Skills / Contact (pinned) | `py-16 md:py-20` |
| Projects / Experience | `py-20 md:py-28` |
| Footer block | `py-14` · copyright row `py-5` |
| Project rows | `py-12 md:py-16` · `gap-8 md:gap-12` |

### Grid patterns

- Contact / Skills: `lg:grid-cols-[0.88fr_1.12fr]` or `[0.85fr_1.15fr]`
- Projects: `md:grid-cols-2` alternating image/copy
- Experience principles: `md:grid-cols-3`
- Form fields: stacked `gap-4`

### Theme band page order

1. Light — Home  
2. Dark + **pin** — About  
3. Light — Projects  
4. Dark + **pin** — Skills  
5. Light — Experience  
6. Dark + **pin** — Contact  
7. Light — Footer  

Pin math (`ThemeBand.tsx`):  
`height ≈ max(70, 32 + itemCount × 14)` vh · scrub `1.2`

---

## Radius

| Element | Radius |
|---------|--------|
| Pills / buttons / badges / nav links | `rounded-full` |
| AD mark | `rounded-[10px]` |
| Paper cards / project images | `rounded-2xl` |
| Skills stack card | `rounded-[1.75rem]` |
| Form inputs | `rounded-xl` |
| Modal | `rounded-3xl` |
| Navbar shell | `rounded-[28px]` |
| Outcome chips | `rounded-xl` |

---

## Buttons & CTAs (`MagneticButton`)

Shared base:

```
inline-flex items-center justify-center gap-2
rounded-full px-6 py-3.5
text-sm font-medium
transition-all duration-300
active:scale-[0.98]
```

Magnetic shell: strength `0.28`, transform ease `200ms`.

| Variant | Styles |
|---------|--------|
| **primary** | `bg-ink` · `text-bg` · hover `bg-accent` + white text |
| **ghost** | border + `bg-elevated` · hover border ink/30 |
| **outline** | border ink/85 · transparent · hover fill ink |

Common size overrides:

| Use | Padding / type |
|-----|----------------|
| Default CTA | `px-6 py-3.5` · `text-sm` |
| Compact (Source / Case study) | `px-4 py-2.5` |
| Hire Me (nav) | `px-4 py-2.5 lg:px-5` · `text-[11px]` uppercase bold |
| Hire Me (footer) | `px-5 py-3` · `text-xs` uppercase |
| Social chips | `px-4 py-2` |
| Full-width submit | same as primary, `w-full` |

Arrow (primary links): Lucide `ArrowUpRight` 16px · hover nudge `translate-x-0.5 -translate-y-0.5`.

---

## Components

### Accent eyebrow

```
inline-flex items-center gap-2
text-xs font-medium uppercase tracking-[0.22em]
text-[var(--muted-soft)]
```

Plus `.accent-dot`: `6×6px` circle (`0.375rem`), `var(--accent)`.

### Paper card (`.paper-card`)

- Background: `var(--bg-elevated)`
- Border: `1px solid var(--border)`
- Light shadow: `0 1px 0 rgba(10,10,10,0.03), 0 24px 60px rgba(10,10,10,0.04)`
- Dark shadow: `0 1px 0 rgba(255,255,255,0.04), 0 24px 60px rgba(0,0,0,0.35)`

Padding: typically `p-5 md:p-6` (form) or `p-6` / `p-7 md:p-10` (skills).

### Badge

```
rounded-full border border-[var(--border)]
bg-[var(--bg-elevated)]
px-3 py-1 text-xs font-medium tracking-wide text-[var(--muted)]
```

Skills badges often `px-4 py-2 text-sm text-ink`.

### Editorial rule (`.editorial-rule`)

`1px` full-width · `background: var(--border)`.

### Navbar

| Prop | Value |
|------|--------|
| Height | `64px` · `md:72px` |
| Outer | centered · `px-3 pt-3 md:px-5 md:pt-4` · `max-w-6xl` |
| AD mark | `size-9 md:size-10` · display · bold · `11px`/`xs` |
| Links | `text-[11px] lg:text-[12px]` uppercase |
| Active | bold + `1px` underline (`layoutId: nav-active`) |
| Entrance | scaleX from `0.28`, `0.85s`, ease `[0.22,1,0.36,1]` |

### Modal

- Width `min(920px, 92vw)` · max-height `90vh`
- Overlay: ink/40 + `backdrop-blur-md`
- Padding `p-6 md:p-8`
- Shadow `0 40px 120px rgba(10,10,10,0.18)`
- Close: `size-10` circle button

### Form inputs

```
rounded-xl border border-[var(--border)]
bg-[var(--bg)] px-4 py-3
text-[var(--ink)]
placeholder: muted-soft
focus:border-[var(--accent)]
```

Textarea: `rows={6}`, `resize-none`.

### Custom cursor

- Hidden native cursor on fine pointers
- Dot + lagging ring; expands with `data-cursor="Label"` on interactive nodes
- Colors follow theme / `data-surface`

### Page loader

- Full-screen paper bg
- AD SVG ink-fill + percent
- Progress bar: `h-[2px] w-40`, track `var(--border)`
- Exit wipe → `portfolio:ready` (gates hero/nav entrance)

### Hero MacBook

- Desktop only (`md+`)
- Absolute right · width ~`min(42–44%, 460–500px)`
- GLB: `/models/MacBookAir_2K.glb`
- Cursor tilt + soft float + contact shadow

### Tech marquee

- Track animation `120s` linear infinite
- Pause on hover
- Logo chips / glass pills on dark About stage

---

## Motion

### Easing

| Use | Curve |
|-----|--------|
| TextReveal | `[0.16, 1, 0.3, 1]` |
| UI / FadeIn / nav | `[0.22, 1, 0.36, 1]` |

### TextReveal timing

| Split | Duration | Stagger |
|-------|----------|---------|
| lines | `1.15s` | `0.2s` |
| chars | `1.0s` | `0.05s` |
| words | `0.95s` | `0.09s` |

Mask reveal: content rises from `y: 110%` → `0%`.

### FadeIn

Default: `opacity 0 → 1`, `y: 24` (often 32–36 on experience), `0.7s`, `viewport once amount 0.2`.

### Lenis

`lerp: 0.08` · `duration: 1.2` · `smoothWheel: true` (disabled when reduced motion).

### Parallax layers (`data-parallax`)

Named layers (e.g. `slow`, `drift`) driven by GSAP ScrollTrigger via `useParallaxSystem`.

### Reduced motion

Global media query collapses animation durations; custom cursor/marquee/Float disabled or simplified via `useReducedMotion()`.

---

## Iconography & imagery

- Icons: **lucide-react** (typical sizes `16`, `18`, `22`)
- Brand mark: **AD** in Syne on rounded square
- Favicon / Apple icon: generated AD tiles (`icon.tsx`, `apple-icon.tsx`)
- Project images: `/images/projects/*` · covers `object-cover object-top`
- Social icons: Simple Icons CDN URLs in `portfolio.ts`
- Aspect ratios: project previews `16/11` · modal hero `16/9`

---

## Z-index (approx.)

| Layer | z |
|-------|---|
| Theme surfaces | `0`–`10` |
| Navbar header | `40` |
| Mobile menu | `40` |
| Modal overlay / content | `80` / `90` |
| Page loader | above content until exit |
| Skip link (focus) | `120` |

---

## Accessibility & interaction

- Skip link → `#home`
- `:focus-visible` accent outline
- `data-cursor` labels for custom cursor copy
- Form `aria-live` for send success/error
- Modal uses Radix Dialog; Lenis stopped while open
- Touch devices keep system cursor

---

## File map (styling-related)

| Path | Role |
|------|------|
| `src/app/globals.css` | Tokens, utilities, paper-card, marquee, a11y |
| `src/app/layout.tsx` | Fonts, metadata, themeColor |
| `src/app/page.tsx` | ThemeBand sequence |
| `src/components/common/MagneticButton.tsx` | Button system |
| `src/components/common/SectionHeading.tsx` | Section title pattern |
| `src/components/layout/Navbar.tsx` | Surface-aware chrome |
| `src/components/layout/ThemeBand.tsx` | Light/dark + pin stages |
| `src/components/animations/TextReveal.tsx` | Type motion |
| `src/components/ui/badge.tsx` | Chips |
| `src/components/ui/modal.tsx` | Case study shell |
| `src/components/effects/*` | Cursor, loader, paper bg |

---

## Quick copy recipes

**Section eyebrow**

```html
<div class="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted-soft)]">
  <span class="accent-dot"></span>
  Label
</div>
```

**Section title**

```html
<h2 class="mt-4 max-w-3xl font-display text-3xl font-semibold leading-[1.05] tracking-tight text-[var(--ink)] md:text-5xl">
  …
</h2>
```

**Primary magnetic CTA**

```tsx
<MagneticButton href="#projects" label="View Projects" />
```

**Ghost CTA**

```tsx
<MagneticButton href="#contact" label="Contact Me" variant="ghost" showArrow={false} />
```
