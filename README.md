<p align="center">
  <img src="src/app/icon.svg" alt="Sofreh Logo" width="56" height="56" />
</p>

<h1 align="center">Sofreh</h1>

<p align="center">
  A Persian-first (RTL) weekly meal planner and grocery budgeter built for Iranian households.
</p>

<p align="center">
  <a href="https://soofreh.vercel.app"><strong>Live Application</strong></a> ·
  <a href="https://github.com/parsanaderidev/sofreh"><strong>GitHub Repository</strong></a> ·
  <a href="./CONTRIBUTING.md"><strong>Contributing</strong></a> ·
  <a href="./LICENSE"><strong>MIT License</strong></a>
</p>

<p align="center">
  <img src="public/og-image.png" alt="Sofreh — Weekly Meal & Grocery Planner" width="760" />
</p>

---

## Overview

Sofreh helps Iranian households plan weekly meals, estimate shopping costs in Toman, and stay within their budget without requiring an account, registration, or backend database. All household preferences, weekly meal plans, and grocery checklists are persisted locally in the browser.

**Live URL:** [https://soofreh.vercel.app](https://soofreh.vercel.app)

## Core Features

- **10-Step Guided Setup:** Configure household size (adults and children), preferred meal slots, cooking days, cuisine preferences, dietary pattern, strict allergens, disliked ingredients, kitchen equipment, time and difficulty limits, weekly budget (Toman), and pantry staples.
- **Deterministic Meal Recommendation Engine:** Generates weekly plans that strictly exclude declared allergens, respect dietary restrictions and available equipment, avoid repetition, and optimize for the household budget.
- **Weekly Meal Planner:** Plan breakfast, lunch, dinner, and snacks across all seven Persian weekdays with per-meal serving steppers, instant meal swapping, removal with undo, and a week-at-a-glance overview.
- **Curated Recipe Collection:** 30 Iranian and everyday recipes with search, category filters, sorting (recommended, economical, fastest), household compatibility filtering, preparation steps, and dynamic serving scaling.
- **Smart Grocery List:** Automatically aggregates repeated ingredients across the week, normalizes compatible units (grams/kilograms, milliliters/liters), groups items into seven market categories, and supports hiding pantry staples, manual item additions, check-offs, and editable unit prices.
- **Persian-First Typography & RTL:** Built for `dir="rtl"` with the **Peyda** typeface, Persian numerals, custom Persian-inspired SVG icons, and a contemporary Iranian editorial design system.

## Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Iconography:** Custom Persian SVG icon system (`src/components/ui/SofrehIcons.tsx`) + Lucide React
- **Runtime & Package Manager:** Bun (`bun@1.4.2`)

## Project Structure

```text
src/
  app/                 # Next.js App Router entry, layout, metadata, global CSS, icon.svg, and Peyda fonts
  components/          # AppShell, WeeklyPlannerView, RecipesView, GroceryListView, GuidedSetupFlow, modals, and UI primitives
  data/                # Curated ingredient catalog and 30 recipes
  hooks/               # Client-side state hook (useSofrehStore)
  lib/                 # Domain types, unit normalization, grocery aggregation, budget logic, recommender, and storage adapter
public/
  images/meals/        # Locally hosted 3D meal illustrations
  images/ingredients/  # Locally hosted 3D ingredient illustrations
  og-image.png         # Open Graph social sharing image (1200x630)
docs/
  design/              # Design direction and audit register
  product/             # Product specification
  architecture/        # Data model and storage adapter specification
```

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) v1.2+ (or Node.js 20+)

### Installation & Local Development

```bash
git clone https://github.com/parsanaderidev/sofreh.git
cd sofreh
bun install
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

```bash
bun dev          # Start the development server
bun test         # Run unit tests (unit normalization, grocery aggregation, budget, recommender)
bun run lint     # Run ESLint
bun run build    # Build the production bundle
bun run start    # Start the production server
```

## Environment Variables

- `NEXT_PUBLIC_SITE_URL` *(optional)* — Canonical base URL used for Open Graph and Twitter metadata in `src/app/layout.tsx` (defaults to `https://soofreh.vercel.app`).

No database or API keys are required.

## Data Storage & Architecture

Sofreh uses a client-first architecture backed by `localStorage` via the `SofrehStorageAdapter` interface (`src/lib/storage.ts`). Business logic for unit conversion, grocery aggregation, budget calculation, and constraint-aware meal recommendation lives in pure, unit-tested TypeScript modules under `src/lib/`.

## Deployment

Sofreh is deployed on Vercel at [https://soofreh.vercel.app](https://soofreh.vercel.app) and connected to the `main` branch of `parsanaderidev/sofreh`.

1. Import `parsanaderidev/sofreh` in Vercel (or run `vercel --prod`).
2. Keep the default Next.js build settings (`bun run build` / `.next`).
3. Optionally set `NEXT_PUBLIC_SITE_URL` to your custom domain.

## Contributing

Contributions are welcome. Please review [CONTRIBUTING.md](./CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) before opening an issue or pull request.

## License

This project is licensed under the [MIT License](./LICENSE).
