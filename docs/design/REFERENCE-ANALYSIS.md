# Reference Research & Visual Design Analysis — Sofreh (سفره)

## 1. Inspected References & Access Status

| Reference | URL / Source | Inspection Method | Status & Notes |
| --- | --- | --- | --- |
| **NeatEat** | `https://www.neateat.app/` | Headless Chromium screenshot & DOM inspection | **Accessible.** Inspected hero, 3-step budget flow, and mobile app UI mockup. |
| **Vercel** | `https://vercel.com/` | Headless Chromium screenshot & DOM inspection | **Accessible.** Inspected header, typography, spacing, borders, and button restraint. |
| **Instagram Reel** | `https://www.instagram.com/reel/Dgv9jREhlyI/...` | Headless Chromium | **Blocked / Login-gated.** Instagram displays a login/signup wall and caption metadata without full unauthenticated reel playback. No bypass attempted. |
| **Dribbble Grocery App** | `https://dribbble.com/shots/27747407-...` & user-uploaded images | User-uploaded high-res screens + Chromium check | **User-uploaded screens inspected directly** (`media_1797030212208_da95a411.jpg`, `media_1797030218008_f27700e7.jpg`). Direct Dribbble URL returned HTTP 202 challenge. |

---

## 2. Key Observations from References

### A. NeatEat (Primary Meal-Planning Reference)
- **Visual Weekly Matrix:** Uses a compact 7-day × meal-slot thumbnail grid at the top of the planner. Planned meals appear as crisp square food photos; empty slots show a quiet `+` affordance.
- **Day-Detail Meal Cards:** Below the weekly overview, the active day lists meals as horizontal cards with a square food thumbnail, uppercase/muted slot eyebrow (e.g., `صبحانه` / `ناهار` / `شام`), dish name, compact metadata (prep time + cost), and a single clean `تعویض` (Swap) button.
- **Budget-First Framing:** Anchors the experience on weekly budget before meal selection, making cost visibility immediate rather than buried in reports.
- **Natural Herb-Green Accent:** Uses a grounded, appetizing olive/herb green on pure white surfaces rather than loud neon or heavy gradients.

### B. Vercel (Interface Discipline & Minimalism Reference)
- **Restraint & Hierarchy:** Generous whitespace, pure white (`#FFFFFF`) and off-white (`#FAFAFA`) surfaces, and crisp `1px` hairline borders (`#E5E7EB` / `#EAEAEA`) instead of heavy drop shadows.
- **Typography & Controls:** High-contrast dark ink (`#111827`), muted secondary text (`#6B7280`), subtle pill badges, and clean outline vs. solid primary buttons.
- **Zero Visual Noise:** No decorative blobs, no glassmorphism, and no gratuitous hover animations.

### C. Dribbble Online Grocery Reference (Cart & Categorization Reference)
- **Grocery Row Anatomy:** Each item row pairs a clean checkbox, a soft-tinted square thumbnail/icon container, item title + unit subtitle, inline quantity/price controls, and a quiet remove action.
- **Summary Panel:** Keeps subtotal, item count, and total clearly separated in a calm summary card.

---

## 3. Sofreh Design Decisions & Visual Identity

1. **Color System (Warm Minimalist + Herb-Sage Accent):**
   - Background: `#FAF9F6` (warm alabaster / off-white)
   - Surface / Cards: `#FFFFFF` with `1px solid #E7E5E4` hairline borders
   - Subtle Surface: `#F4F2ED` (warm stone for empty slots and chips)
   - Primary Text: `#18181B`
   - Secondary Text: `#52525B` / Muted: `#71717A`
   - Primary Accent (Herb / Sabzi Green): `#2F6F4E` (hover `#24583D`), soft tint `#ECF5F0`
   - Warm Saffron / Amber Accent (for subtle warnings / over-budget): `#B45309` on `#FEF3C7` — calm, never alarming.
2. **Typography (`Peyda` / پیدا):**
   - Primary Persian typeface: `Peyda` (`@font-face` configured with `Vazirmatn` from Google Fonts as the open-source bundled fallback so Persian rendering and tabular numerals work seamlessly out of the box, and local/licensed Peyda WOFF2 files can be dropped into `public/fonts/` without code changes).
   - Strict `dir="rtl"`, `lang="fa"`, Persian numerals (`۰-۹`), and `٬` thousand separators for `تومان`.
3. **Original Minimal Logo (`SofrehMark`):**
   - A geometric diamond/octagon-inspired folded cloth (*Sofreh* / سفره) silhouette in a single `1.75px` stroke + center hearth dot, crisp at `20px` favicon size and monochrome-ready.
4. **Layout Architecture:**
   - **Minimal App Shell:** Top bar with Sofreh logo, 3 primary tabs (`برنامه غذایی`، `دستور غذاها`، `لیست خرید`), and a `تنظیمات خانواده` button. Mobile bottom navigation bar for thumb-friendly switching.
   - **Persistent Compact Budget Strip:** Always visible above the workspace, showing Weekly Budget, Estimated Cost, Remaining, Utilization bar, and Planned Meals count.
   - **Weekly Planner:** Desktop 7-day matrix + active day detail / quick-pick modal; Mobile horizontal day selector + stacked meal cards.
   - **Real Food Photography:** Curated, locally stored high-resolution photography in `public/images/dishes/` with consistent `4:3` / `1:1` crops and `object-cover`.
