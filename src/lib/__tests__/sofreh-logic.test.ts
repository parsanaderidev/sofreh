import { describe, expect, it } from "bun:test";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { RECIPE_MAP, RECIPES } from "@/data/recipes";
import {
  calculateIngredientCost,
  calculateRecipeCost,
  calculateWeeklySummary,
} from "@/lib/budget";
import { aggregateWeeklyGroceries } from "@/lib/grocery";
import { recommendWeeklyPlan } from "@/lib/recommender";
import { sanitizePersistedState } from "@/lib/storage";
import {
  computeEffectiveMembers,
  DEFAULT_HOUSEHOLD_SETTINGS,
  EMPTY_WEEKLY_PLAN,
  type HouseholdSettings,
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
        lunch: { recipeId: "ghormeh-sabzi" },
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

    const oil = items.find((i) => i.ingredientId === "cooking-oil");
    expect(oil).toBeDefined();
    expect(oil?.quantity).toBe(7);
    expect(oil?.unit).toBe("tablespoon");
    expect(oil?.recipeCount).toBe(2);
  });

  it("does not misprice incompatible units", () => {
    const tomato = INGREDIENT_CATALOG_MAP.get("tomato")!;
    const cost = calculateIngredientCost(2, "piece", tomato, {});
    expect(cost).toBeNull();
  });
});

describe("Budget & Storage", () => {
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

  it("recovers safely from invalid or out-of-bounds local data", () => {
    const sanitized = sanitizePersistedState({
      household: { membersCount: 99, weeklyBudgetToman: -500 },
      weeklyPlan: { shanbeh: { lunch: { recipeId: "ghormeh-sabzi" } } },
    });
    expect(sanitized).not.toBeNull();
    expect(sanitized!.household.membersCount).toBe(20);
    expect(sanitized!.household.weeklyBudgetToman).toBe(
      DEFAULT_HOUSEHOLD_SETTINGS.weeklyBudgetToman
    );
    expect(sanitized!.weeklyPlan.shanbeh.lunch?.recipeId).toBe(
      "ghormeh-sabzi"
    );
  });
});

describe("Recommendation Engine — 8 User Journeys", () => {
  it("1. Family with 2 adults and 2 children scales portions accurately", () => {
    const members = computeEffectiveMembers(2, 2);
    expect(members).toBe(3); // 2 + 2*0.7 = 3.4 -> 3
    const household: HouseholdSettings = {
      ...DEFAULT_HOUSEHOLD_SETTINGS,
      adultsCount: 2,
      childrenCount: 2,
      membersCount: members,
      weeklyBudgetToman: 4_500_000,
    };
    const res = recommendWeeklyPlan(household, RECIPES, INGREDIENT_CATALOG_MAP);
    expect(res.diagnostics.filledSlots).toBe(21);
  });

  it("2. Vegetarian user never receives meat, poultry, or fish", () => {
    const household: HouseholdSettings = {
      ...DEFAULT_HOUSEHOLD_SETTINGS,
      dietaryPattern: "vegetarian",
    };
    const res = recommendWeeklyPlan(household, RECIPES, INGREDIENT_CATALOG_MAP);
    const meatOrFish = new Set([
      "lamb-stew",
      "ground-beef",
      "chicken-bone",
      "chicken-breast",
      "fish-fillet",
    ]);
    for (const dayPlan of Object.values(res.plan)) {
      for (const meal of Object.values(dayPlan)) {
        if (!meal) continue;
        const recipe = RECIPE_MAP.get(meal.recipeId)!;
        const hasMeat = recipe.ingredients.some((i) =>
          meatOrFish.has(i.ingredientId)
        );
        expect(hasMeat).toBe(false);
      }
    }
  });

  it("3. User with multiple allergies never receives declared allergens", () => {
    const household: HouseholdSettings = {
      ...DEFAULT_HOUSEHOLD_SETTINGS,
      allergies: ["dairy", "nuts", "egg"],
    };
    const res = recommendWeeklyPlan(household, RECIPES, INGREDIENT_CATALOG_MAP);
    for (const dayPlan of Object.values(res.plan)) {
      for (const meal of Object.values(dayPlan)) {
        if (!meal) continue;
        const recipe = RECIPE_MAP.get(meal.recipeId)!;
        expect(recipe.allergens).not.toContain("dairy");
        expect(recipe.allergens).not.toContain("nuts");
        expect(recipe.allergens).not.toContain("egg");
      }
    }
  });

  it("4. User who dislikes eggplant and garlic never receives them", () => {
    const household: HouseholdSettings = {
      ...DEFAULT_HOUSEHOLD_SETTINGS,
      dislikedIngredientIds: ["eggplant", "garlic"],
    };
    const res = recommendWeeklyPlan(household, RECIPES, INGREDIENT_CATALOG_MAP);
    for (const dayPlan of Object.values(res.plan)) {
      for (const meal of Object.values(dayPlan)) {
        if (!meal) continue;
        const recipe = RECIPE_MAP.get(meal.recipeId)!;
        const ids = recipe.ingredients.map((i) => i.ingredientId);
        expect(ids).not.toContain("eggplant");
        expect(ids).not.toContain("garlic");
      }
    }
  });

  it("5. User with no stove/oven (equipment: []) only gets no-cook recipes", () => {
    const household: HouseholdSettings = {
      ...DEFAULT_HOUSEHOLD_SETTINGS,
      equipment: [],
    };
    const res = recommendWeeklyPlan(household, RECIPES, INGREDIENT_CATALOG_MAP);
    for (const dayPlan of Object.values(res.plan)) {
      for (const meal of Object.values(dayPlan)) {
        if (!meal) continue;
        const recipe = RECIPE_MAP.get(meal.recipeId)!;
        expect(recipe.requiredEquipment.length).toBe(0);
      }
    }
  });

  it("6. User with very limited budget receives transparent over-budget warning & substitutions", () => {
    const household: HouseholdSettings = {
      ...DEFAULT_HOUSEHOLD_SETTINGS,
      weeklyBudgetToman: 300_000,
    };
    const res = recommendWeeklyPlan(household, RECIPES, INGREDIENT_CATALOG_MAP);
    expect(res.diagnostics.isOverBudget).toBe(true);
    expect(res.diagnostics.warningsFa.length).toBeGreaterThan(0);
    expect(res.diagnostics.substitutionsFa.length).toBeGreaterThan(0);
  });

  it("7. User who wants only dinner planning only gets dinner slots filled", () => {
    const household: HouseholdSettings = {
      ...DEFAULT_HOUSEHOLD_SETTINGS,
      preferredSlots: ["dinner"],
    };
    const res = recommendWeeklyPlan(household, RECIPES, INGREDIENT_CATALOG_MAP);
    expect(res.diagnostics.totalRequestedSlots).toBe(7);
    expect(res.diagnostics.filledSlots).toBe(7);
    for (const dayPlan of Object.values(res.plan)) {
      expect(dayPlan.breakfast).toBeUndefined();
      expect(dayPlan.lunch).toBeUndefined();
      expect(dayPlan.dinner).toBeDefined();
    }
  });
});
