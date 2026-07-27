# Design System: UCDS Website (Light-Mode-First)

This document defines the visual design system for the UKM Universitas Ciputra Debate Society (UCDS) website. All UI components must adhere to these tokens and CSS variables to maintain consistency and scalability.

---

## 1. Color Palette

All colors are defined as CSS variables inside `src/app/globals.css` and mapped to Tailwind CSS theme tokens. Do not hardcode raw hex values in components.

### Background Colors
| Token | Variable | Value | Description |
| :--- | :--- | :--- | :--- |
| `bg-main` | `--bg-main` | `#ffffff` | Primary page background (pure white) |
| `bg-surface` | `--bg-surface` | `#f8fafc` | Surface container/card background (Slate 50) |
| `bg-surface-hover` | `--bg-surface-hover` | `#f1f5f9` | Hover state for interactive cards (Slate 100) |

### Foreground (Text) Colors
| Token | Variable | Value | Description |
| :--- | :--- | :--- | :--- |
| `fg-primary` | `--fg-primary` | `#0f172a` | Primary text, titles, and bold labels (Slate 900) |
| `fg-secondary` | `--fg-secondary` | `#334155` | Body copy, secondary headers, standard text (Slate 700) |
| `fg-muted` | `--fg-muted` | `#64748b` | Muted descriptions, metadata, inactive links (Slate 500) |

### Brand & Accent Colors (Calm & Modern)
| Token | Variable | Value | Description |
| :--- | :--- | :--- | :--- |
| `brand-primary` | `--brand-primary` | `#2563eb` | Cobalt Blue (Blue 600) — Represents logic, structure |
| `brand-primary-hover` | `--brand-primary-hover` | `#1d4ed8` | Cobalt Blue Hover (Blue 700) |
| `brand-primary-light` | `--brand-primary-light` | `#eff6ff` | Soft Blue background for alerts/badges (Blue 50) |
| `brand-secondary` | `--brand-secondary` | `#0f766e` | Muted Teal (Teal 700) — Secondary highlights |
| `brand-secondary-hover`| `--brand-secondary-hover`| `#115e59` | Teal Hover (Teal 800) |
| `brand-secondary-light`| `--brand-secondary-light`| `#f0fdfa` | Soft Teal background (Teal 50) |

### Borders & Status
| Token | Variable | Value | Description |
| :--- | :--- | :--- | :--- |
| `border-main` | `--border-main` | `#e2e8f0` | General divider/card borders (Slate 200) |
| `border-hover` | `--border-hover` | `#cbd5e1` | Focus / Hover borders (Slate 300) |

---

## 2. Typography

We use Google Fonts loaded via Next.js `next/font/google`:
*   **Headline Font:** `Outfit` (Modern, geometric, bold, professional)
*   **Body Font:** `Inter` (Neutral, highly readable, standard)

### Typography Scale
Use Tailwind class mappings (configured in `globals.css` theme directive):

*   **Display Title / H1:** `font-heading font-extrabold text-4xl sm:text-5xl tracking-tight text-fg-primary`
*   **Section Title / H2:** `font-heading font-bold text-2xl sm:text-3xl tracking-tight text-fg-primary`
*   **Card Title / H3:** `font-heading font-semibold text-lg sm:text-xl text-fg-primary`
*   **Body Text:** `font-body font-normal text-base leading-relaxed text-fg-secondary`
*   **Muted Text / Metadata:** `font-body font-normal text-sm text-fg-muted`

---

## 3. Layout & Elevation Tokens

### Spacing & Whitespace
To maintain a spacious, futuristic look:
*   Use generous section paddings: `py-16 md:py-24`.
*   Grid spacing: `gap-6` or `gap-8`.
*   Container width max: `max-w-6xl` or `max-w-7xl` with `mx-auto px-6`.

### Border Radius
*   Buttons / Small Badges: `rounded-lg` (8px)
*   Cards / Containers: `rounded-2xl` (16px) or `rounded-3xl` (24px) for landing layouts

### Shadows
*   Standard Elevation: `shadow-sm` or `shadow-md`
*   Hover/Interactive Cards: `hover:shadow-lg` with a smooth ease-in-out transition

---

## 4. Interaction & Motion (Micro-animations)

Futuristic visual interest is created through motion, not loud colors:
*   **Standard Transition:** `transition-all duration-300 ease-out`
*   **Hover Lift Effect:** `hover:-translate-y-1 hover:shadow-md hover:border-brand-primary/20`
*   **Hover Scale (Buttons):** `hover:scale-[1.02] active:scale-[0.98]`
*   **Focus Ring:** `focus:outline-none focus:ring-2 focus:ring-brand-primary/50 focus:ring-offset-2`
