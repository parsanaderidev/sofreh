# Sofreh (سفره) — Data Model & Business Logic Specification

> **Scope:** Client-first domain models, unit normalization, deterministic grocery aggregation, Toman cost calculation, and persistence adapter contracts for **Sofreh** (Next.js 16, React 19, TypeScript).

---

## 1. Core TypeScript Domain Models

All monetary values are integer **Toman (`تومان`)** to avoid floating-point currency drift. All Persian user-facing strings live in `*Fa` fields so future localization does not break domain IDs.

```ts
// -----------------------------------------------------------------------------
// Primitives & Enums
// -----------------------------------------------------------------------------

export type WeekdayId =
  | 'shanbeh'       // شنبه
  | 'yekshanbeh'    // یکشنبه
  | 'doshanbeh'     // دوشنبه
  | 'seshanbeh'     // سه‌شنبه
  | 'chaharshanbeh' // چهارشنبه
  | 'panjshanbeh'   // پنج‌شنبه
  | 'jomeh';        // جمعه

export type MealSlot = 'breakfast' | 'lunch' | 'dinner';

export type DietaryTag =
  | 'vegetarian'
  | 'vegan'
  | 'gluten-free'
  | 'dairy-free'
  | 'nut-free'
  | 'low-carb'
  | 'halal'
  | 'kid-friendly';

export type RecipeCategory =
  | 'khoresht'   // خورشت
  | 'polo'       // پلو و چلو
  | 'ash-soup'   // آش و سوپ
  | 'khorak'     // خوراک و کباب
  | 'kookoo'     // کوکو و کتلت
  | 'breakfast'  // صبحانه
  | 'salad-side';// سالاد و پیش‌غذا

export type IngredientCategory =
  | 'produce'    // سبزیجات و میوه
  | 'protein'    // گوشت، مرغ، ماهی و تخم‌مرغ
  | 'dairy'      // لبنیات
  | 'grains'     // برنج، حبوبات و غلات
  | 'spices'     // ادویه و چاشنی
  | 'pantry'     // روغن، رب و خشکبار
  | 'bakery';    // نان و شیرینی

export type MeasurementUnit =
  | 'gram'
  | 'kilogram'
  | 'milliliter'
  | 'liter'
  | 'piece'
  | 'tablespoon'
  | 'teaspoon'
  | 'cup'
  | 'bunch'
  | 'pinch';

// -----------------------------------------------------------------------------
// Household & Settings
// -----------------------------------------------------------------------------

export interface HouseholdSettings {
  /** Positive integer >= 1. Default serving size when a meal slot has no override. */
  membersCount: number;
  /** Target weekly grocery budget in Toman (>= 0). 0 disables utilization warnings. */
  weeklyBudgetToman: number;
  /** Active household dietary filters. */
  dietaryPreferences: DietaryTag[];
  /** Catalog ingredient IDs to flag or exclude during meal planning/suggestions. */
  dislikedIngredients: string[];
  /** Whether initial onboarding has been completed. */
  setupCompleted: boolean;
}

// -----------------------------------------------------------------------------
// Recipes & Ingredient Catalog
// -----------------------------------------------------------------------------

export interface RecipeIngredient {
  /** References IngredientCatalogItem.id */
  ingredientId: string;
  /** Numeric quantity for `recipe.servings`. Must be 0 for `unit === 'pinch'`. */
  quantity: number;
  unit: MeasurementUnit;
  /** Optional preparation note in Persian (e.g., "نگینی خرد شده"). */
  note?: string;
}

export interface Recipe {
  id: string;
  slug: string;
  nameFa: string;
  descriptionFa: string;
  /** Static asset path (e.g., "/images/recipes/ghormeh-sabzi.webp") */
  image: string;
  category: RecipeCategory;
  dietaryTags: DietaryTag[];
  /** Base yield count (> 0) for which `ingredients` quantities are authored. */
  servings: number;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  ingredients: RecipeIngredient[];
}

export interface IngredientCatalogItem {
  id: string;
  nameFa: string;
  category: IngredientCategory;
  /** Canonical unit in which `pricePerUnitToman` is quoted. */
  defaultUnit: MeasurementUnit;
  /** Illustrative default price in Toman per 1 `defaultUnit` (>= 0). */
  pricePerUnitToman: number;
  /** UI/rounding increment in `defaultUnit` (e.g., 50 for gram, 0.5 for piece). */
  unitStep: number;
}

// -----------------------------------------------------------------------------
// Weekly Meal Plan
// -----------------------------------------------------------------------------

export interface PlannedMeal {
  recipeId: string;
  /** Optional per-slot override (> 0). Defaults to `HouseholdSettings.membersCount`. */
  servingsOverride?: number;
}

export type DayPlan = Partial<Record<MealSlot, PlannedMeal>>;

export type WeeklyPlan = Record<WeekdayId, DayPlan>;

// -----------------------------------------------------------------------------
// Grocery List State
// -----------------------------------------------------------------------------

export interface ManualGroceryItem {
  /** Stable client-generated ID (e.g., `manual:${uuid}`). */
  id: string;
  nameFa: string;
  quantity: number;
  unit: MeasurementUnit;
  category: IngredientCategory;
  /** Optional user-entered total or unit price; see Section 4 for handling. */
  estimatedPriceToman?: number;
}

export interface GroceryListState {
  /**
   * Stable composite keys of checked items:
   * - Aggregated catalog items: `ing:${ingredientId}:${unitGroup}`
   * - Manual items: `ManualGroceryItem.id`
   */
  checkedItemIds: string[];
  /** Ad-hoc items added directly by the user outside of planned recipes. */
  manualItems: ManualGroceryItem[];
  /**
   * User price overrides keyed by `IngredientCatalogItem.id`.
   * Value is Toman per 1 `IngredientCatalogItem.defaultUnit`.
   */
  customPricesToman: Record<string, number>;
}
```

### Canonical Defaults & Ordering

- `WEEKDAY_ORDER`: `['shanbeh', 'yekshanbeh', 'doshanbeh', 'seshanbeh', 'chaharshanbeh', 'panjshanbeh', 'jomeh']`.
- `MEAL_SLOT_ORDER`: `['breakfast', 'lunch', 'dinner']`.
- `DEFAULT_HOUSEHOLD_SETTINGS`: `{ membersCount: 2, weeklyBudgetToman: 3_000_000, dietaryPreferences: [], dislikedIngredients: [], setupCompleted: false }`.

---

## 2. Quantity & Unit Normalization Rules

### Supported Units & Persian Labels

| Unit (`MeasurementUnit`) | Persian Label | Unit Group (`UnitGroup`) | Base Unit | Factor to Base | Scalable? |
|---|---|---|---|---|---|
| `gram` | گرم | `mass` | `gram` | `1` | Yes |
| `kilogram` | کیلوگرم | `mass` | `gram` | `1000` | Yes |
| `milliliter` | میلی‌لیتر | `volume` | `milliliter` | `1` | Yes |
| `liter` | لیتر | `volume` | `milliliter` | `1000` | Yes |
| `piece` | عدد | `piece` | `piece` | `1` | Yes |
| `tablespoon` | قاشق غذاخوری | `tablespoon` | `tablespoon` | `1` | Yes |
| `teaspoon` | قاشق چای‌خوری | `teaspoon` | `teaspoon` | `1` | Yes |
| `cup` | پیمانه | `cup` | `cup` | `1` | Yes |
| `bunch` | دسته | `bunch` | `bunch` | `1` | Yes |
| `pinch` | به مقدار لازم | `pinch` | `pinch` | `0` | **No** |

### Normalization & Conversion Rules

1. **Mass (`gram` ↔ `kilogram`):**
   - Internal canonical unit is `gram`.
   - `toBase(q, 'kilogram') = q * 1000`.
   - **Display rule:** If aggregated quantity in `gram` is `>= 1000`, convert to `kilogram` (`q / 1000`) for display; otherwise display as `gram`.
2. **Volume (`milliliter` ↔ `liter`):**
   - Internal canonical unit is `milliliter`.
   - `toBase(q, 'liter') = q * 1000`.
   - **Display rule:** If aggregated quantity in `milliliter` is `>= 1000`, convert to `liter` (`q / 1000`) for display; otherwise display as `milliliter`.
3. **Culinary Spoon & Count Units (`tablespoon`, `teaspoon`, `cup`, `piece`, `bunch`):**
   - Kept in **separate `UnitGroup`s** rather than cross-converting `tablespoon ↔ teaspoon` or `cup ↔ milliliter`.
   - **Rationale:** Iranian recipes distinguish `قاشق غذاخوری`, `قاشق چای‌خوری`, and `پیمانه` by ingredient density and culinary convention; keeping them separate prevents awkward fractional outputs (e.g., `0.333 قاشق غذاخوری`) and preserves recipe intent.
4. **Non-numeric `pinch` (`به مقدار لازم`):**
   - Never scaled by servings and never summed numerically.
   - Multiple occurrences of `(ingredientId, 'pinch')` collapse into a single grocery line item with `quantity: 0` and `unit: 'pinch'`.
5. **Strict Compatibility Guard (No Blind Merging):**
   - Ingredients with **incompatible unit groups** (e.g., `tomato` in `gram` from one recipe and `piece` from another) **must never** be added together. They remain distinct line items keyed by `(ingredientId, unitGroup)`.
   - Only an explicit, per-ingredient conversion table in a future catalog extension could bridge `piece ↔ gram`; without one, strict separation guarantees correctness.

```ts
export type UnitGroup =
  | 'mass'
  | 'volume'
  | 'piece'
  | 'tablespoon'
  | 'teaspoon'
  | 'cup'
  | 'bunch'
  | 'pinch';

export function normalizeToBaseUnit(
  quantity: number,
  unit: MeasurementUnit
): { unitGroup: UnitGroup; baseUnit: MeasurementUnit; baseQuantity: number } {
  switch (unit) {
    case 'kilogram':
      return { unitGroup: 'mass', baseUnit: 'gram', baseQuantity: quantity * 1000 };
    case 'gram':
      return { unitGroup: 'mass', baseUnit: 'gram', baseQuantity: quantity };
    case 'liter':
      return { unitGroup: 'volume', baseUnit: 'milliliter', baseQuantity: quantity * 1000 };
    case 'milliliter':
      return { unitGroup: 'volume', baseUnit: 'milliliter', baseQuantity: quantity };
    case 'pinch':
      return { unitGroup: 'pinch', baseUnit: 'pinch', baseQuantity: 0 };
    default:
      return { unitGroup: unit, baseUnit: unit, baseQuantity: quantity };
  }
}
```

### Display Precision

- Accumulate in base units, rounding floating-point artifacts to 3 decimal places (`Math.round(x * 1000) / 1000`) before display conversion.
- Format numbers using Persian numerals (`۰-۹`) in UI presentation while keeping all internal calculations in standard JS `number`.

---

## 3. Grocery Aggregation Algorithm

The grocery list is derived deterministically as a pure function of `(weeklyPlan, household, recipesById, catalogById, groceryState)`.

### Output Model

```ts
export interface AggregatedGroceryItem {
  /** Composite key: `ing:${ingredientId}:${unitGroup}` or `ManualGroceryItem.id` */
  key: string;
  source: 'recipe' | 'manual';
  ingredientId?: string;
  nameFa: string;
  category: IngredientCategory;
  unitGroup: UnitGroup;
  /** Display-ready quantity (converted to kg/L if >= 1000 g/ml; 0 for pinch). */
  displayQuantity: number;
  displayUnit: MeasurementUnit;
  /** Base-unit quantity prior to display threshold conversion (for exact pricing). */
  baseQuantity: number;
  baseUnit: MeasurementUnit;
  /** Total estimated cost in Toman, or null if unit is incompatible/unpriced. */
  estimatedCostToman: number | null;
  checked: boolean;
  /** Recipe IDs contributing to this line item (empty for manual items). */
  sourceRecipeIds: string[];
}
```

### Deterministic Pipeline

1. **Iterate slots deterministically:**
   - Traverse `WEEKDAY_ORDER`, then `MEAL_SLOT_ORDER`.
   - Skip empty slots or slots whose `recipeId` is missing from `recipesById`.
2. **Compute scale factor per planned meal:**
   ```ts
   const plannedServings = meal.servingsOverride ?? household.membersCount;
   const scale = plannedServings / recipe.servings; // recipe.servings > 0 invariant
   ```
3. **Accumulate scaled ingredients by `(ingredientId, unitGroup)`:**
   - Normalize `ingredient.quantity` via `normalizeToBaseUnit(ingredient.quantity, ingredient.unit)`.
   - If `unitGroup !== 'pinch'`, add `baseQuantity * scale` to the bucket `ing:${ingredientId}:${unitGroup}`.
   - If `unitGroup === 'pinch'`, ensure the bucket exists with `baseQuantity = 0`.
   - Record `recipe.id` in `sourceRecipeIds` (deduplicated).
4. **Resolve display unit & cost per bucket:**
   - Look up `IngredientCatalogItem` from `catalogById[ingredientId]`.
   - Convert `baseQuantity` to `displayQuantity` + `displayUnit` (applying the `>= 1000` rule for `mass` and `volume`).
   - Compute `estimatedCostToman` using Section 4 rules.
5. **Merge `manualItems` & `checkedItemIds`:**
   - Convert `checkedItemIds` to a `Set<string>`.
   - Map each `ManualGroceryItem` to an `AggregatedGroceryItem` with `key = item.id`, `source = 'manual'`, `unitGroup = normalizeToBaseUnit(...).unitGroup`, and `checked = checkedSet.has(item.id)`.
   - Stale IDs in `checkedItemIds` (e.g., from removed meals or deleted manual items) are harmlessly ignored during derivation; prune them lazily when `toggleGroceryItem` or `saveState` runs if desired, without mutating during read/render.
6. **Deterministic sort:**
   - Group/sort by `category` (fixed catalog order), then `nameFa` using `localeCompare('fa')`, then `unitGroup` so identical plans always produce identical list order.

---

## 4. Cost Calculation Rules

> **Note:** Default catalog prices (`pricePerUnitToman`) are **illustrative baseline estimates** in Toman and are always overridable per ingredient via `GroceryListState.customPricesToman`.

### Effective Unit Price Resolution

```ts
export function getEffectiveUnitPriceToman(
  ingredientId: string,
  catalogById: Record<string, IngredientCatalogItem>,
  customPricesToman: Record<string, number>
): number | null {
  if (Object.hasOwn(customPricesToman, ingredientId)) {
    return Math.max(0, Math.round(customPricesToman[ingredientId]));
  }
  const item = catalogById[ingredientId];
  return item ? Math.max(0, Math.round(item.pricePerUnitToman)) : null;
}
```

### Line-Item Costing (`calculateLineItemCost`)

Pricing requires comparing the item's `unitGroup` against `catalogItem.defaultUnit`:

1. **Pinch (`unitGroup === 'pinch'`):** Cost is `0` Toman (negligible pantry seasoning).
2. **Compatible unit group (`itemUnitGroup === catalogUnitGroup`):**
   - Convert `baseQuantity` into `catalogItem.defaultUnit`:
     - Example: catalog quotes `pricePerUnitToman = 450_000` per `kilogram` (`1000 gram`), and the recipe/list needs `250 gram` → `qtyInCatalogUnit = 250 / 1000 = 0.25` → `Math.round(0.25 * 450_000) = 112_500` Toman.
   - Return `Math.round(qtyInCatalogUnit * effectiveUnitPrice)`.
3. **Incompatible unit group (`itemUnitGroup !== catalogUnitGroup`):**
   - Return `null` (unpriced) and flag the item in the UI (e.g., «قیمت نامشخص — واحد متفاوت»). **Never** multiply a `piece` quantity by a `kilogram` price.
4. **Manual items:**
   - If `manualItem.estimatedPriceToman` is defined (`>= 0`), use `Math.round(manualItem.estimatedPriceToman)`; otherwise `null` (does not corrupt total with fake zeros, tracked as unpriced count).

### Recipe, Meal, and Weekly Budget Metrics

| Metric | Formula | Notes |
|---|---|---|
| **Recipe Base Cost** | `sum(cost(ing_i))` at `recipe.servings` | Sums all priced ingredients (`!== null`). Track `hasUnpricedIngredients: boolean`. |
| **Recipe Scaled Cost** | `recipeBaseCost * (household.membersCount / recipe.servings)` | Shown in recipe browser/cards for the user's household. |
| **Planned Meal Cost** | `recipeBaseCost * ((meal.servingsOverride ?? household.membersCount) / recipe.servings)` | Per-slot cost on the weekly planner. |
| **Total Weekly Cost** | `sum(item.estimatedCostToman ?? 0)` across aggregated items | Computed over the aggregated grocery list (catalog items + manual items with prices). Equals sum of all Planned Meal Costs + priced manual items, up to integer rounding per aggregated line. |
| **Budget Remaining** | `household.weeklyBudgetToman - totalWeeklyCost` | Negative values indicate overspend (تجاوز از بودجه). |
| **Budget Utilization %** | `weeklyBudgetToman > 0 ? Math.round((totalWeeklyCost / weeklyBudgetToman) * 100) : null` | UI states: `< 85%` normal, `85%–100%` warning, `> 100%` over budget. |

---

## 5. Storage Adapter Interface (`SofrehStorageAdapter`)

Client persistence is abstracted behind `SofrehStorageAdapter`. Using `Promise`-returning methods lets the `localStorage` implementation resolve immediately while allowing a future SQLite (OPFS/WASM or server API) adapter to drop in without touching React components or business logic.

```ts
export const CURRENT_SCHEMA_VERSION = 1 as const;
export const SOFREH_STORAGE_KEY = 'sofreh:state:v1';

export interface SofrehPersistedState {
  schemaVersion: number;
  updatedAt: string; // ISO-8601 timestamp
  household: HouseholdSettings;
  weeklyPlan: WeeklyPlan;
  groceryList: GroceryListState;
}

export interface SofrehStorageAdapter {
  /** Loads persisted state, migrating or falling back to defaults if invalid/missing. */
  loadState(): Promise<SofrehPersistedState>;
  /** Persists complete state snapshot atomically. */
  saveState(state: SofrehPersistedState): Promise<void>;
  /** Clears persisted data and returns a fresh default state snapshot. */
  resetState(): Promise<SofrehPersistedState>;
}
```

### `localStorage` Implementation Guarantees

1. **SSR Safety:** When `typeof window === 'undefined'` (Next.js Server Components / pre-render), `loadState()` returns `createDefaultState()`, and `saveState()` is a safe no-op.
2. **Invalid JSON & Corruption Fallback:** `loadState()` wraps `JSON.parse` in `try/catch` and validates structural invariants (`isValidPersistedState`) before returning. Malformed JSON, wrong primitive types, or `membersCount < 1` fall back cleanly to `createDefaultState()` without throwing unhandled exceptions.
3. **Schema Versioning & Forward Migrations:**
   - State is stored with `schemaVersion: CURRENT_SCHEMA_VERSION`.
   - `migrateState(raw)` inspects `raw.schemaVersion` and runs sequential pure migrators (`v1 -> v2 -> ...`). Unknown future versions or unrecoverable shapes fall back to defaults (optionally preserving `household` if valid).
4. **Quota / Storage Access Errors:** `saveState()` catches `DOMException` (e.g., `QuotaExceededError`, Safari private mode restrictions) and surfaces a typed non-fatal storage warning rather than crashing the UI.
5. **SQLite Drop-in Path:** A future `SqliteStorageAdapter implements SofrehStorageAdapter` maps `household`, `weekly_plan_slots`, `grocery_checked_items`, `grocery_manual_items`, and `custom_prices` tables into `SofrehPersistedState` inside `loadState()` / `saveState()`, leaving all aggregation, normalization, costing, and UI hooks unchanged.
