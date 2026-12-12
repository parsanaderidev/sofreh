# Sofreh (سفره)

A Persian-first (RTL) meal planner and grocery budgeter designed for Iranian households.

**برنامه‌ریزی غذا و خرید هفتگی، متناسب با بودجه خانواده.**

## Overview

Sofreh helps Iranian families plan weekly meals, estimate shopping costs in Toman, and stay within budget without requiring an account, login, or backend database. Preferences, weekly meal plans, and grocery checklists are persisted locally in the browser.

## Core Features

- **10-Step Guided Setup:** Configure household size (adults and children), preferred meal slots, cooking days, cuisine preferences, dietary pattern, strict allergens, disliked ingredients, kitchen equipment, time/difficulty limits, weekly budget (Toman), and pantry staples.
- **Deterministic Meal Recommendation Engine:** Generates weekly plans that strictly exclude declared allergens, respect dietary restrictions and available equipment, avoid repetition, and optimize for household budget.
- **Weekly Meal Planner (`برنامه هفته`):** Plan breakfast, lunch, dinner, and snacks across all seven Persian weekdays (`شنبه` to `جمعه`) with per-meal serving steppers, instant swap/remove with undo, and a week-at-a-glance overview.
- **Curated Recipe Collection (`دستور غذاها`):** 30 Iranian and everyday recipes with search, category filters, sorting (recommended, economical, fastest), compatibility filtering, preparation steps, and serving scaling.
- **Smart Grocery List (`فهرست خرید`):** Aggregates repeated ingredients across the week, normalizes compatible units (`گرم` / `کیلوگرم`, `میلی‌لیتر` / `لیتر`), groups items into 7 market categories, supports pantry-staple hiding, manual items, check-offs, and editable unit prices.
- **Persian-First Typography & RTL:** Built for `dir="rtl"` with the **Peyda** typeface, Persian numerals, custom Persian-inspired SVG icons, and an Iranian editorial visual language.

## Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Icons:** Custom Persian SVG icon system (`src/components/ui/SofrehIcons.tsx`) + Lucide React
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

- `NEXT_PUBLIC_SITE_URL` *(optional)* — Canonical base URL used for Open Graph and Twitter metadata in `src/app/layout.tsx` (defaults to `https://sofreh.vercel.app`).

No database or API keys are required.

## Data Storage & Architecture

Sofreh uses a client-first architecture backed by `localStorage` via the `SofrehStorageAdapter` interface (`src/lib/storage.ts`). Business logic for unit conversion, grocery aggregation, budget calculation, and constraint-aware meal recommendation lives in pure, unit-tested TypeScript modules under `src/lib/`.

## Deployment (Vercel)

1. Import the `parsanaderidev/sofreh` repository in Vercel (or run `vercel --prod` with the Vercel CLI).
2. Keep the default Next.js build settings (`bun run build` / `.next`).
3. Optionally set `NEXT_PUBLIC_SITE_URL` to your production domain so Open Graph links resolve to your canonical URL.

## Contributing

Contributions are welcome. Please review [CONTRIBUTING.md](./CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) before opening an issue or pull request.

## License

This project is licensed under the [MIT License](./LICENSE).
