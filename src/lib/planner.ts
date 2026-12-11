import { recommendWeeklyPlan } from "./recommender";
import type {
  HouseholdSettings,
  IngredientCatalogItem,
  Recipe,
  WeeklyPlan,
} from "./types";

export function buildSuggestedWeeklyPlan(
  household: HouseholdSettings,
  recipes: Recipe[],
  catalogMap: Map<string, IngredientCatalogItem>
): WeeklyPlan {
  return recommendWeeklyPlan(household, recipes, catalogMap).plan;
}
