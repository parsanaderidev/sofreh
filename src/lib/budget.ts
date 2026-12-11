import type {
  AggregatedGroceryItem,
  HouseholdSettings,
  IngredientCatalogItem,
  PlannedMeal,
  Recipe,
  WeeklyPlan,
} from "./types";
import { MEAL_SLOT_ORDER, WEEKDAY_ORDER } from "./types";
import { areUnitsCompatible, normalizeToBaseUnit } from "./units";

export function getEffectiveUnitPrice(
  item: IngredientCatalogItem,
  customPricesToman: Record<string, number>
): number {
  const custom = customPricesToman[item.id];
  if (typeof custom === "number" && Number.isFinite(custom) && custom >= 0) {
    return Math.round(custom);
  }
  return item.pricePerUnitToman;
}

/**
 * Computes the cost of a single ingredient quantity if its unit is compatible
 * with the catalog item's defaultUnit. Returns null if units are incompatible
 * rather than mispricing.
 */
export function calculateIngredientCost(
  quantity: number,
  unit: IngredientCatalogItem["defaultUnit"],
  catalogItem: IngredientCatalogItem,
  customPricesToman: Record<string, number>
): number | null {
  if (unit === "pinch" || catalogItem.defaultUnit === "pinch") {
    return 0;
  }
  if (!areUnitsCompatible(unit, catalogItem.defaultUnit)) {
    return null;
  }
  const normalizedInput = normalizeToBaseUnit(quantity, unit);
  const normalizedCatalog = normalizeToBaseUnit(1, catalogItem.defaultUnit);
  const unitPrice = getEffectiveUnitPrice(catalogItem, customPricesToman);
  const ratio = normalizedInput.quantity / normalizedCatalog.quantity;
  return Math.round(ratio * unitPrice);
}

export function calculateRecipeCost(
  recipe: Recipe,
  targetServings: number,
  catalogMap: Map<string, IngredientCatalogItem>,
  customPricesToman: Record<string, number> = {}
): number {
  const scale = targetServings / Math.max(1, recipe.servings);
  let total = 0;
  for (const ing of recipe.ingredients) {
    const item = catalogMap.get(ing.ingredientId);
    if (!item) continue;
    const cost = calculateIngredientCost(
      ing.quantity * scale,
      ing.unit,
      item,
      customPricesToman
    );
    if (cost !== null) {
      total += cost;
    }
  }
  return Math.round(total);
}

export function calculatePlannedMealCost(
  meal: PlannedMeal,
  household: HouseholdSettings,
  recipeMap: Map<string, Recipe>,
  catalogMap: Map<string, IngredientCatalogItem>,
  customPricesToman: Record<string, number> = {}
): number {
  const recipe = recipeMap.get(meal.recipeId);
  if (!recipe) return 0;
  const targetServings = meal.servingsOverride ?? household.membersCount;
  return calculateRecipeCost(recipe, targetServings, catalogMap, customPricesToman);
}

export function calculateGroceryTotal(items: AggregatedGroceryItem[]): number {
  return items.reduce((sum, item) => sum + (item.estimatedCostToman ?? 0), 0);
}

export interface WeeklyBudgetSummary {
  weeklyBudgetToman: number;
  estimatedCostToman: number;
  remainingToman: number;
  utilizationPercent: number;
  isOverBudget: boolean;
  plannedMealsCount: number;
}

export function calculateWeeklySummary(
  weeklyPlan: WeeklyPlan,
  household: HouseholdSettings,
  aggregatedGroceries: AggregatedGroceryItem[]
): WeeklyBudgetSummary {
  let plannedMealsCount = 0;
  for (const day of WEEKDAY_ORDER) {
    const dayPlan = weeklyPlan[day];
    if (!dayPlan) continue;
    for (const slot of MEAL_SLOT_ORDER) {
      if (dayPlan[slot]?.recipeId) {
        plannedMealsCount += 1;
      }
    }
  }

  const estimatedCostToman = calculateGroceryTotal(aggregatedGroceries);
  const weeklyBudgetToman = Math.max(0, Math.round(household.weeklyBudgetToman));
  const remainingToman = weeklyBudgetToman - estimatedCostToman;
  const utilizationPercent =
    weeklyBudgetToman > 0
      ? Math.round((estimatedCostToman / weeklyBudgetToman) * 100)
      : estimatedCostToman > 0
        ? 100
        : 0;

  return {
    weeklyBudgetToman,
    estimatedCostToman,
    remainingToman,
    utilizationPercent,
    isOverBudget: estimatedCostToman > weeklyBudgetToman,
    plannedMealsCount,
  };
}
