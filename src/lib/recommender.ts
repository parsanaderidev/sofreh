import { calculateRecipeCost } from "./budget";
import { toPersianDigits } from "./format";
import type {
  AllergenId,
  HouseholdSettings,
  IngredientCatalogItem,
  MealSlot,
  Recipe,
  WeekdayId,
  WeeklyPlan,
} from "./types";
import {
  EMPTY_WEEKLY_PLAN,
  MEAL_SLOT_LABELS_FA,
  WEEKDAY_LABELS_FA,
  WEEKDAY_ORDER,
} from "./types";

const MEAT_IDS = new Set([
  "lamb-stew",
  "ground-beef",
  "chicken-bone",
  "chicken-breast",
]);

const FISH_IDS = new Set(["fish-fillet"]);

const ANIMAL_DAIRY_EGG_IDS = new Set([
  "kashk",
  "feta-cheese",
  "butter",
  "yogurt",
  "milk",
  "egg",
  "honey",
]);

export interface UnfilledSlotDiagnostic {
  day: WeekdayId;
  slot: MealSlot;
  reasonFa: string;
}

export interface RecommendationDiagnostics {
  totalRequestedSlots: number;
  filledSlots: number;
  unfilledSlots: UnfilledSlotDiagnostic[];
  estimatedCostToman: number;
  isOverBudget: boolean;
  warningsFa: string[];
  substitutionsFa: string[];
}

export interface RecommendationResult {
  plan: WeeklyPlan;
  diagnostics: RecommendationDiagnostics;
}

function getRecipeAllergens(
  recipe: Recipe,
  catalogMap: Map<string, IngredientCatalogItem>
): Set<AllergenId> {
  const set = new Set<AllergenId>(recipe.allergens);
  for (const ing of recipe.ingredients) {
    const item = catalogMap.get(ing.ingredientId);
    if (item?.allergens) {
      for (const a of item.allergens) set.add(a);
    }
  }
  return set;
}

export function isRecipeAllowedForHousehold(
  recipe: Recipe,
  household: HouseholdSettings,
  catalogMap: Map<string, IngredientCatalogItem>
): boolean {
  // 1. STRICT Allergen Exclusion
  if (household.allergies.length > 0) {
    const recipeAllergens = getRecipeAllergens(recipe, catalogMap);
    for (const allergen of household.allergies) {
      if (recipeAllergens.has(allergen)) return false;
    }
  }

  // 2. STRICT Disliked Ingredients Exclusion
  if (household.dislikedIngredientIds.length > 0) {
    const dislikedSet = new Set(household.dislikedIngredientIds);
    for (const ing of recipe.ingredients) {
      if (dislikedSet.has(ing.ingredientId)) return false;
    }
  }

  // 3. STRICT Kitchen Equipment Check
  if (recipe.requiredEquipment.length > 0) {
    const available = new Set(household.equipment);
    for (const eq of recipe.requiredEquipment) {
      if (!available.has(eq)) return false;
    }
  }

  // 4. STRICT Dietary Pattern Check
  const ingIds = recipe.ingredients.map((i) => i.ingredientId);
  switch (household.dietaryPattern) {
    case "vegan":
      if (
        ingIds.some(
          (id) =>
            MEAT_IDS.has(id) ||
            FISH_IDS.has(id) ||
            ANIMAL_DAIRY_EGG_IDS.has(id)
        )
      ) {
        return false;
      }
      break;
    case "vegetarian":
      if (ingIds.some((id) => MEAT_IDS.has(id) || FISH_IDS.has(id))) {
        return false;
      }
      break;
    case "pescatarian":
      if (ingIds.some((id) => MEAT_IDS.has(id))) {
        return false;
      }
      break;
    case "low-carb":
      if (!recipe.dietaryTags.includes("low-carb")) {
        return false;
      }
      break;
    case "high-protein":
      if (!recipe.dietaryTags.includes("high-protein")) {
        return false;
      }
      break;
    case "none":
      break;
  }

  // 5. Cooking Time Check
  if (household.maxCookTimeMinutes !== null) {
    const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
    if (totalTime > household.maxCookTimeMinutes) {
      return false;
    }
  }

  // 6. Difficulty Check
  if (
    household.preferredDifficulty === "easy" &&
    recipe.difficulty === "elaborate"
  ) {
    return false;
  }

  return true;
}

export function filterEligibleRecipes(
  household: HouseholdSettings,
  recipes: Recipe[],
  catalogMap: Map<string, IngredientCatalogItem>
): Recipe[] {
  return recipes.filter((r) =>
    isRecipeAllowedForHousehold(r, household, catalogMap)
  );
}

/**
 * Deterministic, constraint-respecting weekly meal recommendation engine.
 * Never violates allergies, dietary restrictions, dislikes, or equipment.
 */
export function recommendWeeklyPlan(
  household: HouseholdSettings,
  recipes: Recipe[],
  catalogMap: Map<string, IngredientCatalogItem>
): RecommendationResult {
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

  const eligible = filterEligibleRecipes(household, recipes, catalogMap);
  const costCache = new Map<string, number>();
  for (const r of eligible) {
    costCache.set(
      r.id,
      calculateRecipeCost(r, household.membersCount, catalogMap)
    );
  }

  const activeDays = WEEKDAY_ORDER.filter((d) =>
    household.planningDays.includes(d)
  );
  const slots = household.preferredSlots;
  const totalRequestedSlots = activeDays.length * slots.length;

  const usedIngredients = new Set<string>();
  const recipeUseCount = new Map<string, number>();
  const unfilledSlots: UnfilledSlotDiagnostic[] = [];
  let runningCost = 0;
  let filledSlots = 0;

  // Estimate remaining budget per slot
  const targetSlotBudget =
    totalRequestedSlots > 0
      ? household.weeklyBudgetToman / totalRequestedSlots
      : household.weeklyBudgetToman;

  for (let dIdx = 0; dIdx < activeDays.length; dIdx++) {
    const day = activeDays[dIdx];
    const isCookingDay = household.cookingDays.includes(day);

    for (const slot of slots) {
      // Batch cooking / leftovers reuse on non-cooking days for lunch/dinner
      if (
        !isCookingDay &&
        household.preferBatchCooking &&
        (slot === "lunch" || slot === "dinner") &&
        dIdx > 0
      ) {
        const prevDay = activeDays[dIdx - 1];
        const prevMeal = plan[prevDay]?.[slot];
        if (prevMeal) {
          plan[day][slot] = { recipeId: prevMeal.recipeId };
          filledSlots += 1;
          // Reuse assumes batch cooking cost already accounted or split; we still track ingredient cost accurately via grocery aggregation
          runningCost += costCache.get(prevMeal.recipeId) ?? 0;
          continue;
        }
      }

      const candidates = eligible.filter((r) => r.mealTypes.includes(slot));
      if (candidates.length === 0) {
        unfilledSlots.push({
          day,
          slot,
          reasonFa: `برای وعده ${MEAL_SLOT_LABELS_FA[slot]} روز ${WEEKDAY_LABELS_FA[day]} غذایی مطابق با محدودیت‌های شما یافت نشد.`,
        });
        continue;
      }

      // Deterministic scoring
      let bestRecipe = candidates[0];
      let bestScore = -Infinity;

      for (const candidate of candidates) {
        let score = 0;
        const cost = costCache.get(candidate.id) ?? 0;
        const uses = recipeUseCount.get(candidate.id) ?? 0;

        // Strong anti-repetition penalty
        score -= uses * 120;

        // Cuisine preference bonus
        if (
          household.cuisinePreferences.length === 0 ||
          household.cuisinePreferences.includes(candidate.cuisine)
        ) {
          score += 35;
        }

        // Difficulty match bonus
        if (
          household.preferredDifficulty !== "any" &&
          candidate.difficulty === household.preferredDifficulty
        ) {
          score += 15;
        }

        // Ingredient reuse bonus (reduces grocery sprawl)
        let overlap = 0;
        for (const ing of candidate.ingredients) {
          if (usedIngredients.has(ing.ingredientId)) {
            overlap += 1;
          }
        }
        score += Math.min(25, overlap * 5);

        // Budget alignment
        const remainingSlots = Math.max(1, totalRequestedSlots - filledSlots);
        const remainingBudget = Math.max(
          0,
          household.weeklyBudgetToman - runningCost
        );
        const dynamicCap = Math.min(
          targetSlotBudget * 1.4,
          remainingBudget / remainingSlots
        );

        if (cost <= dynamicCap) {
          score += 25;
        } else {
          const overRatio =
            dynamicCap > 0 ? (cost - dynamicCap) / dynamicCap : 1;
          score -= Math.min(80, Math.round(overRatio * 45));
        }

        // Deterministic tie-breaker by slug
        if (
          score > bestScore ||
          (score === bestScore && candidate.slug < bestRecipe.slug)
        ) {
          bestScore = score;
          bestRecipe = candidate;
        }
      }

      plan[day][slot] = { recipeId: bestRecipe.id };
      filledSlots += 1;
      runningCost += costCache.get(bestRecipe.id) ?? 0;
      recipeUseCount.set(
        bestRecipe.id,
        (recipeUseCount.get(bestRecipe.id) ?? 0) + 1
      );
      for (const ing of bestRecipe.ingredients) {
        usedIngredients.add(ing.ingredientId);
      }
    }
  }

  const isOverBudget = runningCost > household.weeklyBudgetToman;
  const warningsFa: string[] = [];
  const substitutionsFa: string[] = [];

  if (unfilledSlots.length > 0) {
    warningsFa.push(
      `با توجه به حساسیت‌ها، رژیم یا وسایل آشپزخانه انتخابی، برای ${toPersianDigits(
        unfilledSlots.length
      )} وعده غذای منطبق پیدا نشد.`
    );
  }

  if (isOverBudget) {
    warningsFa.push(
      `هزینه تقریبی برنامه پیشنهادی از بودجه هفتگی شما بیشتر است.`
    );
    const cheaperAlternatives = eligible
      .filter((r) => r.mealTypes.includes("lunch") || r.mealTypes.includes("dinner"))
      .sort((a, b) => (costCache.get(a.id) ?? 0) - (costCache.get(b.id) ?? 0))
      .slice(0, 3)
      .map((r) => r.nameFa);
    if (cheaperAlternatives.length > 0) {
      substitutionsFa.push(
        `برای کاهش هزینه می‌توانید برخی وعده‌ها را با گزینه‌های اقتصادی‌تر مثل ${cheaperAlternatives.join(
          "، "
        )} جایگزین کنید.`
      );
    }
  }

  return {
    plan,
    diagnostics: {
      totalRequestedSlots,
      filledSlots,
      unfilledSlots,
      estimatedCostToman: Math.round(runningCost),
      isOverBudget,
      warningsFa,
      substitutionsFa,
    },
  };
}
