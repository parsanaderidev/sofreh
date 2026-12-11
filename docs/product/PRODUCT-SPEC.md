# Sofreh (سفره) — Product & UX Specification (v1 MVP)

> **Product Name:** Sofreh (`سفره`)  
> **Tagline / Core Promise:** برنامه‌ریزی غذا و خرید هفتگی، متناسب با بودجه خانواده.  
> **Nature:** Minimal, open-source, Persian-first (`dir="rtl"`), offline-capable local-first web application.

---

## 1. Product Vision & Core Promise

**Sofreh (`سفره`)** helps Iranian households plan their weekly meals (`شنبه` through `جمعه`) around a realistic family budget in `تومان` and automatically turn that plan into an organized, editable grocery list.

### Core Design Principles
- **Persian-first & culturally authentic:** Native RTL layout (`dir="rtl"`), proper Persian typography and ZWNJ (`نیم‌فاصله`), Persian digits (`۰–۹`), `تومان` pricing, `شنبه`–`جمعه` week structure, and everyday Iranian home-cooked recipes.
- **Zero-friction local utility:** Works immediately in the browser without sign-up, onboarding walls, or external servers. All user data persists locally in `localStorage`.
- **Budget clarity without anxiety:** Surfaces meal and grocery costs calmly so households can make informed trade-offs (`تغییر وعده` or `ویرایش بودجه`) without punitive warnings.
- **Minimal surface area:** Three focused workspaces (`برنامه غذایی`، `دستور غذاها`، `لیست خرید`) supported by a persistent budget summary and a lightweight settings drawer.

---

## 2. Target User & Household Context

- **Primary User:** A household planner in Iran deciding what to cook for the week while managing grocery spending.
- **Household Parameters:**
  - **Members (`تعداد اعضای خانواده`):** Integer `≥ 1` (default: `۳` or `۴` if skipped). Scales recipe ingredient quantities and per-meal cost estimates.
  - **Weekly Budget (`بودجه هفتگی`):** Amount in `تومان` (editable anytime; sensible default provided if skipped).
  - **Optional Preferences / Dislikes (`محدودیت‌ها و ترجیحات`):** Lightweight tags (e.g., `بدون گوشت قرمز`، `گیاهی`، `بدون لبنیات`) or excluded ingredients (`بادمجان`، `کرفس`) used for soft filtering/indicators in recipe discovery.

---

## 3. MVP User Journeys

### Journey 1: First-Time Arrival & Instant Start
**Goal:** Get the user to the weekly planner in under 15 seconds with zero mandatory setup.

1. User opens Sofreh for the first time (no existing `localStorage` state).
2. A lightweight welcome card/modal appears (`خوش آمدید به سفره`) with three minimal inputs:
   - `تعداد اعضای خانواده` (stepper, default `۳`)
   - `بودجه هفتگی (تومان)` (numeric input with quick presets, e.g., `۲٬۰۰۰٬۰۰۰`، `۳٬۵۰۰٬۰۰۰`، `۵٬۰۰۰٬۰۰۰` تومان)
   - Optional collapsible/inline `ترجیحات غذایی` (dislikes / dietary tags)
3. Two clear actions:
   - Primary: `ذخیره و شروع برنامه‌ریزی` (saves settings and opens `برنامه غذایی`)
   - Secondary (always visible): `رد شدن و شروع با پیش‌فرض` (applies sensible defaults immediately and opens `برنامه غذایی`)
4. **Return visits:** Bypass welcome setup completely and load directly into `برنامه غذایی` with saved state.

### Journey 2: Weekly Meal Planning (`برنامه غذایی`)
**Goal:** Plan `شنبه` to `جمعه` across `صبحانه`، `ناهار`، and `شام` while seeing immediate budget impact.

1. **Grid / Day View:** Displays all 7 Persian weekdays (`شنبه`، `یک‌شنبه`، `دوشنبه`، `سه‌شنبه`، `چهارشنبه`، `پنج‌شنبه`، `جمعه`), each with 3 meal slots:
   - `صبحانه` (Breakfast)
   - `ناهار` (Lunch)
   - `شام` (Dinner)
2. **Adding a Meal:** Clicking an empty slot (`+ افزودن غذا`) opens a quick recipe picker drawer/modal pre-targeted to that `(day, slot)` (showing matching category suggestions first, e.g., `صبحانه` recipes for breakfast slots, with full search/filter access).
3. **Inspecting & Adjusting Planned Meals:** Each filled slot displays:
   - Recipe title (e.g., `قورمه‌سبزی`)
   - Serving count badge (`۳ نفر`, defaulting to household size, locally adjustable per slot)
   - Estimated meal cost in `تومان` (e.g., `۱۸۵٬۰۰۰ تومان`)
4. **Replacing or Removing:** From a filled slot, the user can:
   - View recipe details (`مشاهده دستور`)
   - Adjust servings for that meal (`تغییر تعداد نفرات`, e.g., for guests)
   - Replace with another recipe (`جایگزینی غذا`)
   - Remove from slot (`حذف از برنامه`)
5. **Live Cost & Budget Feedback:** Every add, replace, remove, or serving change immediately updates:
   - Per-meal cost
   - Daily subtotal (optional subtle readout)
   - Total weekly estimated cost (`هزینه کل هفته`)
   - Top Budget Overview bar (`مانده بودجه` & utilization bar)
   - Auto-generated Grocery List (`لیست خرید`)

### Journey 3: Recipe Discovery & Details (`دستور غذاها`)
**Goal:** Browse 20–30 authentic Iranian recipes, scale servings, and assign dishes directly to the week.

1. **Catalog View:**
   - Instant Persian search (`جستجو در نام غذا یا مواد اولیه...`)
   - Category filter chips: `همه`، `خورش`، `پلو و چلو`، `صبحانه`، `سبک و فوری`، `آش و سوپ`، `گیاهی`
   - Optional filter/toggle for `سازگار با ترجیحات من` (hides or deprioritizes dishes matching user dislikes when preferences are set)
2. **Recipe Card:** Shows title, category badge, total time (`زمان پخت و آماده‌سازی`), and estimated cost for the current household size (`حدود ... تومان برای ۳ نفر`).
3. **Recipe Detail View (Modal or Drawer):**
   - Full title, short description, category, prep time (`زمان آماده‌سازی`), cook time (`زمان پخت`)
   - Interactive serving adjuster (`تعداد نفرات`: `-` / `+`, initialized to household member count)
   - Scaled ingredient list with quantities, units, and estimated total cost
   - Concise step-by-step preparation instructions (`طرز تهیه`)
   - Primary CTA: `افزودن به برنامه غذایی` → lets user pick day (`شنبه`–`جمعه`) and meal slot (`صبحانه`، `ناهار`، `شام`), confirming replacement if the slot is already occupied.

### Journey 4: Smart Grocery List (`لیست خرید`)
**Goal:** Turn the weekly meal plan into a practical, editable shopping checklist with live cost tracking.

1. **Auto-Generation & Aggregation:**
   - Automatically aggregates ingredients across all planned meals for the week, scaled by each meal slot's serving count.
   - Groups items under the 7 standard Persian supermarket/bazaar categories (displaying only non-empty categories, or clearly labeling manual items):
     1. `سبزیجات و صیفی‌جات`
     2. `گوشت و مرغ`
     3. `لبنیات و تخم‌مرغ`
     4. `حبوبات`
     5. `برنج و غلات`
     6. `ادویه و چاشنی`
     7. `سایر اقلام`
2. **Item Interactions:**
   - **Checkbox (`خریداری‌شده`):** Toggling marks an item as bought (muted styling + strike-through) while preserving state in `localStorage`. Show quick summary of bought vs remaining items (e.g., `۸ از ۲۲ قلم خریداری‌شده`).
   - **Editable Approximate Price (`ویرایش قیمت تقریبی`):** User can tap/click any item's estimated price (`تومان`) to override it with actual market prices. Manual price overrides persist for that item and feed into the live totals.
   - **Manual Add (`افزودن قلم دستی`):** Lightweight inline form to add custom items (name, optional quantity/unit, category defaulting to `سایر اقلام`, optional estimated price in `تومان`).
   - **Remove Item (`حذف`):** Users can delete manual items or exclude/uncheck auto-generated items they already have at home (with an option to restore excluded plan items if needed).
3. **Live Total Cost:**
   - Displays `جمع کل لیست خرید` (live sum of active items' estimated/edited prices), plus optional breakdown of `باقیمانده برای خرید` (unchecked items total).

### Journey 5: Budget Overview (`خلاصه بودجه`)
**Goal:** Keep weekly spending aligned with the household budget at a glance.

- **Persistent / Accessible Summary Strip:** Visible at the top of the app across all 3 primary sections (compact single-row bar on desktop; concise expandable/top strip on mobile).
- **Displayed Metrics:**
  - `بودجه هفتگی`: Configured weekly budget in `تومان` (quick-editable via settings trigger)
  - `هزینه برآوردشده`: Current weekly total cost (reflecting planned meals and any manual grocery price edits/additions—see data consistency rule below)
  - `مانده بودجه`: `بودجه هفتگی − هزینه برآوردشده`
  - `نوار مصرف بودجه`: Linear progress bar showing percentage used (`۰٪` to `۱۰۰٪+`)
  - `وعده‌های ثبت‌شده`: Count of filled meal slots (e.g., `۱۲ از ۲۱ وعده`)
- **Budget States:**
  - **Under / Within Budget (`≤ 85%`):** Calm neutral/emerald accent.
  - **Approaching Budget (`86%–100%`):** Soft warm sand/amber accent (`نزدیک به سقف بودجه`).
  - **Over Budget (`> 100%`):** Calm, non-alarming amber/terracotta tone (no harsh red alerts or blocking modals). Text reads clearly: `... تومان بیش از بودجه هفتگی` with a gentle suggestion link (`بررسی وعده‌های پرهزینه` or `ویرایش بودجه`).
- **Cost Consistency Rule:** To avoid confusing users with two conflicting weekly totals, meal cost estimates derive from the same ingredient unit-price table used by the grocery list. When the user overrides an ingredient's price or adds/removes manual grocery items, the `جمع کل لیست خرید` reflects those edits directly, and the Budget Overview clearly reflects the active weekly grocery total (`هزینه برآوردشده`).

---

## 4. Main Application Screens & Navigation

### Information Architecture
| Section / Surface | Persian Label | Role |
|---|---|---|
| **Primary Tab 1** | `برنامه غذایی` | Default workspace. 7-day (`شنبه`–`جمعه`) × 3-slot (`صبحانه`، `ناهار`، `شام`) planner with per-meal cost and quick add/replace/remove actions. |
| **Primary Tab 2** | `دستور غذاها` | Searchable, filterable catalog of 20–30 authentic Iranian recipes with serving scaling and add-to-plan flow. |
| **Primary Tab 3** | `لیست خرید` | Auto-aggregated, categorized shopping checklist with manual items, editable prices, and live totals. |
| **Global Strip** | `خلاصه بودجه` | Persistent compact bar showing weekly budget, estimated cost, remaining amount, progress bar, and planned meals count. |
| **Settings Modal / Drawer** | `تنظیمات خانواده و بودجه` | Lightweight drawer/modal triggered from the header/budget bar to edit `تعداد اعضای خانواده`, `بودجه هفتگی`, `ترجیحات غذایی`, or `بازنشانی اطلاعات`. |

### Navigation Layout
- **Desktop (`≥ 768px`):**
  - Top header (`dir="rtl"`): Sofreh (`سفره`) brand mark on the right, 3 primary navigation tabs (`برنامه غذایی`، `دستور غذاها`، `لیست خرید`) centered/inline, and `تنظیمات` button on the left.
  - Directly beneath header: compact persistent `خلاصه بودجه` bar.
- **Mobile (`< 768px`):**
  - Top header: Brand (`سفره`) + `تنظیمات` icon button, plus compact `خلاصه بودجه` summary card.
  - Fixed bottom navigation bar with 3 equal tabs (`برنامه غذایی`، `دستور غذاها`، `لیست خرید`), touch targets `≥ 44px`.

---

## 5. Essential Edge Cases & Behavioral Rules

1. **Empty Week (`هفته خالی`):**
   - **Planner:** Shows all 7 day slots cleanly with a calm empty-state banner (`هنوز غذایی برای این هفته انتخاب نشده است`) and a single primary CTA (`انتخاب از دستور غذاها`) that navigates to `دستور غذاها` or opens the recipe picker.
   - **Budget Overview:** Shows `۰ تومان` estimated cost, `۱۰۰٪` remaining budget, and `۰ وعده ثبت‌شده`.
   - **Grocery List:** Displays an informative empty state (`با افزودن غذا به برنامه هفتگی، لیست خرید به‌صورت خودکار ساخته می‌شود`) while keeping the `+ افزودن قلم دستی` action available.
2. **Over-Budget State (`فراتر از بودجه`):**
   - Never disables adding meals or grocery items.
   - Progress bar fills to `100%` visually without overflowing its container, switching smoothly to a calm warm amber/terracotta state.
   - Displays exact positive overrun (`۲۴۰٬۰۰۰ تومان بیش از بودجه`) instead of confusing negative signs where `مانده بودجه` would otherwise be shown.
3. **Zero Household Members Guard (`حداقل ۱ نفر`):**
   - Household member count is strictly clamped to `[1, 20]` (same for per-meal serving overrides, minimum `1`).
   - Decrement (`-`) button disables at `1`, and direct numeric input sanitizes `0`, empty, or negative values back to `1` on blur/submit—preventing division-by-zero or zero-quantity ingredients.
4. **Incompatible Units in Grocery List (`واحدهای ناسازگار`):**
   - Same-family metric/volume units (e.g., `گرم` + `کیلوگرم`, `میلی‌لیتر` + `لیتر`) convert and sum cleanly into the friendlier unit (e.g., `۱٬۲۰۰ گرم` → `۱٫۲ کیلوگرم`).
   - Non-convertible units for the same ingredient (e.g., `۲ عدد پیاز` and `۳۰۰ گرم پیاز`, or `۱ قاشق غذاخوری` and `۱۰۰ گرم`) MUST NOT be silently dropped or added numerically. Instead, display combined quantities clearly in the item row (e.g., `۲ عدد + ۳۰۰ گرم`) while preserving a single checkable grocery row and single editable approximate price.
   - Seasonings/small amounts (`به مقدار لازم`) aggregate without numeric multiplication (remain `به مقدار لازم`).
5. **`localStorage` Corruption or Schema Mismatch (`خطای داده‌های ذخیره`):**
   - Wrap all reads in defensive JSON parsing + schema validation (`schemaVersion`).
   - If stored data is corrupted, unparseable, or invalid, safely fall back to clean defaults (never crash to a white screen) and surface a brief dismissible Persian notice (`اطلاعات ذخیره‌شده قابل خواندن نبود و به حالت پیش‌فرض بازنشانی شد`).
   - Provide an explicit `بازنشانی کامل اطلاعات` action inside `تنظیمات خانواده و بودجه` with a confirmation step (`آیا مطمئن هستید؟`).
6. **Mobile vs. Desktop Layout (`واکنش‌گرایی موبایل و دسکتاپ`):**
   - **Desktop:** Displays a 7-day overview (7-column matrix or spacious 2-column/row-per-day grid where all 7 days and 3 slots are scannable without awkward horizontal page overflow).
   - **Mobile:** Never squeezes 7 weekday columns into a narrow viewport. Uses a horizontal scrollable/pill day selector (`شنبه`–`جمعه`) showing one active day's 3 meal cards at a time (with cost & quick actions) or clean vertical day cards, keeping all interactive controls `≥ 44px` tall and readable without horizontal page scrolling.

---

## 6. Explicit Non-Goals (Out of Scope for v1)

To keep Sofreh fast, minimal, and focused, the following are **explicitly out of scope for v1**:
- User accounts, login/registration, cloud sync, or multi-user household collaboration.
- Online supermarket integrations, live store price scraping, or in-app grocery ordering/checkout.
- Calorie counting, macronutrient breakdowns, or medical/clinical diet tracking.
- Multi-week history, future calendar scheduling beyond the current 7-day week, or recurring weekly templates.
- AI recipe generation or chatbot assistants.
- Pantry/fridge inventory management (beyond checking off or removing items in the weekly grocery list).
- Social/community features (user-submitted recipes, comments, ratings, public sharing).
