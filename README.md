# Sofreh (سفره)

A minimal, Persian-first (RTL) meal planner and grocery budgeter for Iranian households.

**برنامه‌ریزی غذا و خرید هفتگی، متناسب با بودجه خانواده.**

---

## Overview

Sofreh helps Iranian families plan their weekly meals, estimate shopping costs in Toman, and stay within budget—without requiring an account, login, or backend server. All preferences, meal plans, and grocery lists are stored locally in the browser.

## Key Features

- **Guided 6-Step Setup:** Quickly configure household size, weekly budget (Toman), meal slots, cooking days, and pantry staples in a focused step-by-step flow.
- **Weekly Meal Planner:** Plan breakfast, lunch, and dinner across all seven Persian weekdays (`شنبه` to `جمعه`) with per-meal serving adjustments and instant cost updates.
- **Curated Iranian Recipes:** 24 everyday Iranian dishes with search, category filters, preparation/cooking times, dynamic serving scaling, and local dish photography.
- **Smart Grocery List:** Automatically aggregates repeated ingredients across the week, normalizes compatible units (`گرم` / `کیلوگرم`, `میلی‌لیتر` / `لیتر`), groups items into 7 Persian categories with cohesive ingredient illustrations, and supports checkboxes, manual additions, and editable approximate prices.
- **Live Budget Tracking:** Persistent summary bar showing estimated shopping cost, remaining budget, utilization progress, and planned meal count.
- **Persian-First Typography & RTL:** Built for `dir="rtl"` with the Peyda typeface and Persian numeral/currency formatting throughout.

## Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **Runtime & Package Manager:** Bun

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) (v1.2+ recommended)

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
bun dev        # Start the development server
bun test       # Run unit tests for unit normalization, grocery aggregation, and budget logic
bun run lint   # Run ESLint
bun run build  # Build the production bundle
```

## Project Structure

```text
src/
  app/                 # Next.js App Router entry, layout, global CSS, and SVG app icon
  components/          # Guided onboarding, weekly planner, recipe browser, grocery list, and UI primitives
  data/                # Curated Iranian ingredient catalog and 24 recipes
  hooks/               # Client-side state management hook (useSofrehStore)
  lib/                 # Domain types, unit normalization, grocery aggregation, budget logic, and storage adapter
public/
  images/dishes/       # Locally hosted Iranian dish photography and attribution (SOURCES.md)
  images/ingredients/  # MIT-licensed Fluent Emoji 3D ingredient illustrations
docs/
  design/              # Reference analysis and V2 design review
  product/             # MVP product specification
  architecture/        # Data model and storage adapter specification
```

## Architecture Notes

Sofreh uses a client-first architecture backed by `localStorage` through the `SofrehStorageAdapter` interface (`src/lib/storage.ts`). Business logic for unit conversion, grocery aggregation, and budget calculation lives in pure, unit-tested TypeScript modules under `src/lib/`.

## Contributing

Contributions are welcome. Please review [CONTRIBUTING.md](./CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) before opening an issue or pull request.

## License

This project is licensed under the [MIT License](./LICENSE).
