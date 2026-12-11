import { calculateRecipeCost } from "./budget";
import type {
  HouseholdSettings,
  IngredientCatalogItem,
  MealSlot,
  Recipe,
  WeeklyPlan,
} from "./types";
import { EMPTY_WEEKLY_PLAN, WEEKDAY_ORDER } from "./types";

/**
 * Deterministically builds a balanced weekly Iranian meal plan
 * tailored to the user's selected cookingDays, preferredSlots, and budget.
 */
export function buildSuggestedWeeklyPlan(
  household: HouseholdSettings,
  recipes: Recipe[],
  catalogMap: Map<string, IngredientCatalogItem>
): WeeklyPlan {
  const plan: WeeklyPlan = {
    ...EMPTY_WEEKLY_PLAN,
    shanbeh: {},
    yekshanbeh: {},
    doshanbeh: {},
    seshanbeh: {},
    chaharshanbeh: {},
    panjshanbeh: {},
    jomeh: {},
  };

  const breakfastPool = recipes.filter(
    (r) => r.category === "breakfast" || r.id === "adasi"
  );
  const lunchPool = recipes.filter(
    (r) => r.category === "khoresht" || r.category === "polo"
  );
  const dinnerPool = recipes.filter(
    (r) =>
      r.category === "quick" ||
      r.category === "vegetarian" ||
      r.category === "ash-soup"
  );

  // Sort pools by cost ascending if budget is tight
  const sortByCost = (pool: Recipe[]) =>
    [...pool].sort(
      (a, b) =>
        calculateRecipeCost(a, household.membersCount, catalogMap) -
        calculateRecipeCost(b, household.membersCount, catalogMap)
    );

  const bPool = sortByCost(breakfastPool);
  const lPool = sortByCost(lunchPool);
  const dPool = sortByCost(dinnerPool);

  let runningCost = 0;
  const maxBudget = household.weeklyBudgetToman;
  const activeDays = WEEKDAY_ORDER.filter((d) =>
    household.cookingDays.includes(d)
  );

  activeDays.forEach((day, dayIdx) => {
    const slots: MealSlot[] = household.preferredSlots;
    for (const slot of slots) {
      const pool =
        slot === "breakfast" ? bPool : slot === "lunch" ? lPool : dPool;
      if (pool.length === 0) continue;

      // Pick a varied recipe; if running over budget, prefer cheapest in pool
      const candidate =
        runningCost > maxBudget * 0.85
          ? pool[dayIdx % Math.min(2, pool.length)]
          : pool[(dayIdx * 2 + (slot === "dinner" ? 1 : 0)) % pool.length];

      const cost = calculateRecipeCost(
        candidate,
        household.membersCount,
        catalogMap
      );
      runningCost += cost;
      plan[day][slot] = { recipeId: candidate.id };
    }
  });

  return plan;
}
