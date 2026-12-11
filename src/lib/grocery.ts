import type {
  AggregatedGroceryItem,
  GroceryListState,
  HouseholdSettings,
  IngredientCatalogItem,
  IngredientCategory,
  MeasurementUnit,
  Recipe,
  UnitGroup,
  WeeklyPlan,
} from "./types";
import {
  INGREDIENT_CATEGORY_ORDER,
  MEAL_SLOT_ORDER,
  WEEKDAY_ORDER,
} from "./types";
import { normalizeToBaseUnit, toDisplayUnit } from "./units";
import { calculateIngredientCost } from "./budget";

interface PlanAccumulator {
  key: string;
  ingredientId: string;
  nameFa: string;
  category: IngredientCategory;
  baseQuantity: number;
  baseUnit: MeasurementUnit;
  unitGroup: UnitGroup;
  recipeIds: Set<string>;
}

/**
 * Deterministically aggregates all ingredients from the weekly meal plan,
 * normalizes compatible units (g/kg, ml/L), keeps incompatible units separate,
 * and merges manual grocery items & checked states.
 */
export function aggregateWeeklyGroceries(
  weeklyPlan: WeeklyPlan,
  household: HouseholdSettings,
  groceryState: GroceryListState,
  recipeMap: Map<string, Recipe>,
  catalogMap: Map<string, IngredientCatalogItem>
): AggregatedGroceryItem[] {
  const checkedSet = new Set(groceryState.checkedItemIds);
  const accumulators = new Map<string, PlanAccumulator>();

  for (const day of WEEKDAY_ORDER) {
    const dayPlan = weeklyPlan[day];
    if (!dayPlan) continue;

    for (const slot of MEAL_SLOT_ORDER) {
      const planned = dayPlan[slot];
      if (!planned) continue;
      const recipe = recipeMap.get(planned.recipeId);
      if (!recipe) continue;

      const targetServings = planned.servingsOverride ?? household.membersCount;
      const scale = targetServings / Math.max(1, recipe.servings);

      for (const ing of recipe.ingredients) {
        const catalogItem = catalogMap.get(ing.ingredientId);
        if (!catalogItem) continue;

        const normalized = normalizeToBaseUnit(ing.quantity * scale, ing.unit);
        const key = `ing:${ing.ingredientId}:${normalized.unitGroup}`;

        const existing = accumulators.get(key);
        if (existing) {
          existing.baseQuantity += normalized.quantity;
          existing.recipeIds.add(recipe.id);
        } else {
          accumulators.set(key, {
            key,
            ingredientId: ing.ingredientId,
            nameFa: catalogItem.nameFa,
            category: catalogItem.category,
            baseQuantity: normalized.quantity,
            baseUnit: normalized.baseUnit,
            unitGroup: normalized.unitGroup,
            recipeIds: new Set([recipe.id]),
          });
        }
      }
    }
  }

  const items: AggregatedGroceryItem[] = [];

  for (const acc of accumulators.values()) {
    const catalogItem = catalogMap.get(acc.ingredientId);
    if (!catalogItem) continue;
    const display = toDisplayUnit(acc.baseQuantity, acc.baseUnit);
    const estimatedCostToman = calculateIngredientCost(
      display.quantity,
      display.unit,
      catalogItem,
      groceryState.customPricesToman
    );

    items.push({
      key: acc.key,
      source: "plan",
      ingredientId: acc.ingredientId,
      nameFa: acc.nameFa,
      category: acc.category,
      quantity: display.quantity,
      unit: display.unit,
      unitGroup: acc.unitGroup,
      estimatedCostToman,
      checked: checkedSet.has(acc.key),
      recipeCount: acc.recipeIds.size,
    });
  }

  for (const manual of groceryState.manualItems) {
    const normalized = normalizeToBaseUnit(manual.quantity, manual.unit);
    const display = toDisplayUnit(normalized.quantity, normalized.baseUnit);
    const key = `manual:${manual.id}`;

    items.push({
      key,
      source: "manual",
      manualId: manual.id,
      nameFa: manual.nameFa,
      category: manual.category,
      quantity: display.quantity,
      unit: display.unit,
      unitGroup: normalized.unitGroup,
      estimatedCostToman: Math.max(0, Math.round(manual.estimatedCostToman)),
      checked: checkedSet.has(key),
      recipeCount: 0,
    });
  }

  const categoryRank = new Map<IngredientCategory, number>(
    INGREDIENT_CATEGORY_ORDER.map((cat, idx) => [cat, idx])
  );

  items.sort((a, b) => {
    const rankDiff =
      (categoryRank.get(a.category) ?? 99) -
      (categoryRank.get(b.category) ?? 99);
    if (rankDiff !== 0) return rankDiff;
    const nameDiff = a.nameFa.localeCompare(b.nameFa, "fa");
    if (nameDiff !== 0) return nameDiff;
    return a.unitGroup.localeCompare(b.unitGroup);
  });

  return items;
}
