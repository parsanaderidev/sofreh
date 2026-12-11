# Design Review & Refinement Plan (V2) — Sofreh (سفره)

## 1. Audit of Current Implementation vs. NeatEat Benchmark

After inspecting NeatEat (`neateat.app`, `screensdesign.com`, and App Store screens) alongside our V1 implementation:

| Area | V1 Observation | V2 Refinement |
| --- | --- | --- |
| **First-use experience** | Dense single-modal settings form (`HouseholdSetupModal`) | **6-step guided flow** (one question per step with progress bar, Back/Next, and quick skip/edit). |
| **Visual weight** | Feels slightly dashboard-like (4-column stat box, heavy card borders, dashed empty boxes) | **Lightweight NeatEat-style layout**: soft `#FAFAF8` canvas, pure `#FFFFFF` surfaces, hairline `#ECEBE6` borders, minimal compact budget pill/bar, lightweight `+ افزودن وعده` rows instead of dashed boxes. |
| **Color palette** | Dark forest green (`#2F6F4E`) feels slightly formal | **Soft, calm herb-apple green (`#6DA338`)** with `#F2F7EC` soft tint, `#1C1D1B` ink, and `#666860` secondary text. |
| **Typography** | Fell back to Vazirmatn | **Peyda (`PeydaWeb-*.woff2`)** loaded locally via `next/font/local` and enforced across 100% of elements, inputs, placeholders, and numerals. |
| **Ingredients** | Text-only rows in grocery list and recipe details | **Cohesive 3D ingredient illustrations** (MIT-licensed Microsoft Fluent Emoji 3D PNGs) in soft tinted squares for effortless scanning. |
| **Logo** | Rotated diamond-in-square looked geometric/technical | **Redesigned minimal Sofreh mark** (explored 3 directions below). |

---

## 2. Logo Exploration & Selection

Requirements: minimal, recognizable at `16px`–`32px`, monochrome-ready, subtle connection to a Persian *Sofreh* (سفره), zero forks/spoons/chef-hats/clichés.

1. **Concept A — Laid Sofreh Cloth (Folded Corner):** A soft rounded-square cloth silhouette with a gentle folded corner crease. Simple, warm, and immediately reads as a spread cloth/mat, though at `16px` the inner fold line can look like a document icon.
2. **Concept B — Gathering Circle (4 Symmetric Arcs):** Four soft rounded corners/leaves framing an open center, evoking people gathering around a shared *sofreh*. Clean, warm, unmistakable at `16px` and `32px`, and completely distinct from document or SaaS icons.
3. **Concept C — Draped Horizon:** A horizontal line with a curved cloth arc beneath. Elegant, but less balanced inside a square app icon.

**Selected Direction:** **Concept B (Gathering Sofreh)** — four soft rounded-petal corners forming a woven square around a calm open center, paired with the `سفره` Peyda bold wordmark.

---

## 3. Simplified Application Structure

1. **Guided First-Use Flow (6 Steps):**
   - Step 1: تعداد اعضای خانواده
   - Step 2: بودجه هفتگی
   - Step 3: وعده‌های غذایی موردنیاز (`صبحانه`، `ناهار`، `شام`)
   - Step 4: روزهای برنامه‌ریزی یا آشپزی (`شنبه` تا `جمعه`)
   - Step 5: مواد اولیه‌ای که معمولاً در خانه موجود هستند (اختیاری — برای حذف خودکار یا علامت‌گذاری در لیست خرید)
   - Step 6: تأیید اطلاعات و ساخت برنامه
2. **3 Clean Primary Screens:**
   - `برنامه غذایی`: Compact 7-day strip + clean vertical day meal list + inline budget progress bar.
   - `دستور غذاها`: Search + simple category pills + clean 2/3-column photo cards.
   - `لیست خرید`: Grouped by 7 Persian categories, each item featuring its soft 3D ingredient illustration, quantity, checkbox, and optional price edit.
