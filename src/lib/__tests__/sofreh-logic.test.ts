import { describe, expect, it } from "bun:test";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { RECIPE_MAP } from "@/data/recipes";
import {
  calculateIngredientCost,
  calculateRecipeCost,
  calculateWeeklySummary,
} from "@/lib/budget";
import { aggregateWeeklyGroceries } from "@/lib/grocery";
import { sanitizePersistedState } from "@/lib/storage";
import {
  DEFAULT_HOUSEHOLD_SETTINGS,
  EMPTY_WEEKLY_PLAN,
  type WeeklyPlan,
} from "@/lib/types";
import {
  areUnitsCompatible,
  normalizeToBaseUnit,
  toDisplayUnit,
} from "@/lib/units";

describe("Unit normalization", () => {
  it("normalizes kilograms to grams and formats >= 1000g back to kg", () => {
    const norm = normalizeToBaseUnit(1.5, "kilogram");
    expect(norm.quantity).toBe(1500);
    expect(norm.baseUnit).toBe("gram");
    expect(norm.unitGroup).toBe("mass");

    const disp = toDisplayUnit(1500, "gram");
    expect(disp.quantity).toBe(1.5);
    expect(disp.unit).toBe("kilogram");
  });

  it("keeps incompatible units separate", () => {
    expect(areUnitsCompatible("gram", "kilogram")).toBe(true);
    expect(areUnitsCompatible("milliliter", "liter")).toBe(true);
    expect(areUnitsCompatible("gram", "piece")).toBe(false);
    expect(areUnitsCompatible("tablespoon", "teaspoon")).toBe(false);
  });
});

describe("Grocery aggregation", () => {
  it("aggregates repeated ingredients across recipes and scales by household members", () => {
    const plan: WeeklyPlan = {
      ...EMPTY_WEEKLY_PLAN,
      shanbeh: {
        lunch: { recipeId: "ghormeh-sabzi" }, // 4 servings -> scaled to 4
        dinner: { recipeId: "kuku-sabzi" },
      },
    };
    const household = { ...DEFAULT_HOUSEHOLD_SETTINGS, membersCount: 4 };
    const items = aggregateWeeklyGroceries(
      plan,
      household,
      { checkedItemIds: [], manualItems: [], customPricesToman: {} },
      RECIPE_MAP,
      INGREDIENT_CATALOG_MAP
    );

    // Both ghormeh-sabzi (450g rice? no, kuku-sabzi has no rice; both have cooking-oil & turmeric)
    const oil = items.find((i) => i.ingredientId === "cooking-oil");
    expect(oil).toBeDefined();
    expect(oil?.quantity).toBe(7); // 4 tbsp + 3 tbsp
    expect(oil?.unit).toBe("tablespoon");
    expect(oil?.recipeCount).toBe(2);
  });

  it("does not misprice incompatible units", () => {
    const tomato = INGREDIENT_CATALOG_MAP.get("tomato")!;
    // tomato defaultUnit is kilogram, so piece is incompatible
    const cost = calculateIngredientCost(2, "piece", tomato, {});
    expect(cost).toBeNull();
  });
});

describe("Budget calculations", () => {
  it("computes recipe cost and weekly budget summary deterministically", () => {
    const omelet = RECIPE_MAP.get("omelet-gojeh")!;
    const costFor2 = calculateRecipeCost(omelet, 2, INGREDIENT_CATALOG_MAP, {});
    const costFor4 = calculateRecipeCost(omelet, 4, INGREDIENT_CATALOG_MAP, {});
    expect(costFor4).toBe(costFor2 * 2);

    const plan: WeeklyPlan = {
      ...EMPTY_WEEKLY_PLAN,
      shanbeh: { breakfast: { recipeId: "omelet-gojeh" } },
    };
    const household = {
      ...DEFAULT_HOUSEHOLD_SETTINGS,
      membersCount: 2,
      weeklyBudgetToman: 50_000,
    };
    const groceries = aggregateWeeklyGroceries(
      plan,
      household,
      { checkedItemIds: [], manualItems: [], customPricesToman: {} },
      RECIPE_MAP,
      INGREDIENT_CATALOG_MAP
    );
    const summary = calculateWeeklySummary(plan, household, groceries);
    expect(summary.plannedMealsCount).toBe(1);
    expect(summary.estimatedCostToman).toBe(costFor2);
    expect(summary.isOverBudget).toBe(costFor2 > 50_000);
  });
});

describe("Storage sanitization", () => {
  it("recovers safely from invalid or out-of-bounds local data", () => {
    const sanitized = sanitizePersistedState({
      household: { membersCount: 99, weeklyBudgetToman: -500 },
      weeklyPlan: { shanbeh: { lunch: { recipeId: "ghormeh-sabzi" } } },
    });
    expect(sanitized).not.toBeNull();
    expect(sanitized!.household.membersCount).toBe(20);
    expect(sanitized!.household.weeklyBudgetToman).toBe(DEFAULT_HOUSEHOLD_SETTINGS.weeklyBudgetToman);
    expect(sanitized!.weeklyPlan.shanbeh.lunch?.recipeId).toBe("ghormeh-sabzi");
  });
});
