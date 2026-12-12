"use client";

import React, { useState } from "react";
import { CalendarPlus, Clock, Minus, Plus, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { IngredientIcon } from "@/components/ui/IngredientIcon";
import { MealIllustration } from "@/components/ui/MealIllustration";
import { Modal } from "@/components/ui/Modal";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { RECIPE_MAP } from "@/data/recipes";
import { calculateRecipeCost } from "@/lib/budget";
import { formatMinutesFa, formatToman, toPersianDigits } from "@/lib/format";
import { formatQuantityWithUnitFa } from "@/lib/units";
import type {
  HouseholdSettings,
  MealSlot,
  Recipe,
  WeekdayId,
  WeeklyPlan,
} from "@/lib/types";
import {
  DIETARY_TAG_LABELS_FA,
  MEAL_SLOT_LABELS_FA,
  MEAL_SLOT_ORDER,
  RECIPE_CATEGORY_LABELS_FA,
  WEEKDAY_LABELS_FA,
  WEEKDAY_ORDER,
} from "@/lib/types";

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  onClose: () => void;
  household: HouseholdSettings;
  weeklyPlan: WeeklyPlan;
  customPricesToman: Record<string, number>;
  onAddToPlan: (
    day: WeekdayId,
    slot: MealSlot,
    recipeId: string,
    servings: number
  ) => void;
}

export function RecipeDetailModal({
  recipe,
  onClose,
  household,
  weeklyPlan,
  customPricesToman,
  onAddToPlan,
}: RecipeDetailModalProps) {
  if (!recipe) return null;

  return (
    <Modal
      open={Boolean(recipe)}
      onClose={onClose}
      title={recipe.nameFa}
      subtitle={RECIPE_CATEGORY_LABELS_FA[recipe.category]}
      maxWidthClass="max-w-2xl"
    >
      <RecipeDetailContent
        key={recipe.id}
        recipe={recipe}
        onClose={onClose}
        household={household}
        weeklyPlan={weeklyPlan}
        customPricesToman={customPricesToman}
        onAddToPlan={onAddToPlan}
      />
    </Modal>
  );
}

function roundScaledQuantity(
  qty: number,
  unit: Recipe["ingredients"][number]["unit"]
): number {
  if (unit === "piece" || unit === "bunch") {
    return Math.max(0.5, Math.round(qty * 2) / 2);
  }
  return qty;
}

function RecipeDetailContent({
  recipe,
  onClose,
  household,
  weeklyPlan,
  customPricesToman,
  onAddToPlan,
}: Omit<RecipeDetailModalProps, "recipe"> & { recipe: Recipe }) {
  const [servings, setServings] = useState(household.membersCount);
  const [targetDay, setTargetDay] = useState<WeekdayId>(
    household.planningDays[0] ?? "shanbeh"
  );
  const [targetSlot, setTargetSlot] = useState<MealSlot>(
    recipe.mealTypes[0] ?? "lunch"
  );

  const scale = servings / Math.max(1, recipe.servings);
  const estimatedCost = calculateRecipeCost(
    recipe,
    servings,
    INGREDIENT_CATALOG_MAP,
    customPricesToman
  );

  const existingMealId = weeklyPlan[targetDay]?.[targetSlot]?.recipeId;
  const existingRecipe = existingMealId
    ? RECIPE_MAP.get(existingMealId)
    : undefined;

  return (
    <div className="space-y-5">
      {/* Cohesive Soft-3D Meal Illustration */}
      <MealIllustration
        src={recipe.image}
        fallbackKey={recipe.illustrationKey}
        alt={recipe.nameFa}
        size="hero"
        className="border border-[#ecebe6]"
      />

      {/* Description & Badges */}
      <div>
        <p className="text-sm text-[#62645c] leading-relaxed">
          {recipe.descriptionFa}
        </p>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <Badge variant="neutral">
            <Clock className="w-3.5 h-3.5" />
            <span>
              زمان کل:{" "}
              {formatMinutesFa(recipe.prepTimeMinutes + recipe.cookTimeMinutes)}
            </span>
          </Badge>
          <Badge variant="accent">
            هزینه تخمینی ({toPersianDigits(servings)} نفر):{" "}
            {formatToman(estimatedCost)}
          </Badge>
          {recipe.dietaryTags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="outline">
              {DIETARY_TAG_LABELS_FA[tag]}
            </Badge>
          ))}
        </div>
      </div>

      {/* Serving Adjuster & Ingredients */}
      <div className="border border-[#ecebe6] rounded-2xl p-4 bg-[#fafaf8]">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#ecebe6]">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1c1d1b]">
            <Users className="w-4 h-4 text-[#6da338]" />
            <span>
              مواد لازم (دستور پایه: {toPersianDigits(recipe.servings)} نفر)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#62645c]">تعداد نفرات:</span>
            <button
              type="button"
              onClick={() => setServings((s) => Math.max(1, s - 1))}
              aria-label="کاهش نفرات"
              className="w-7 h-7 rounded-lg border border-[#ecebe6] bg-white flex items-center justify-center hover:bg-[#f3f3ef] cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-10 text-center text-sm font-bold">
              {toPersianDigits(servings)}
            </span>
            <button
              type="button"
              onClick={() => setServings((s) => Math.min(20, s + 1))}
              aria-label="افزایش نفرات"
              className="w-7 h-7 rounded-lg border border-[#ecebe6] bg-white flex items-center justify-center hover:bg-[#f3f3ef] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <ul className="divide-y divide-[#ecebe6] mt-1">
          {recipe.ingredients.map((ing, idx) => {
            const catalogItem = INGREDIENT_CATALOG_MAP.get(ing.ingredientId);
            if (!catalogItem) return null;
            const scaledQty = roundScaledQuantity(
              ing.quantity * scale,
              ing.unit
            );
            const inPantry = household.pantryStaples.includes(ing.ingredientId);
            return (
              <li
                key={`${ing.ingredientId}-${idx}`}
                className="py-2.5 flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-2.5">
                  <IngredientIcon
                    ingredientId={ing.ingredientId}
                    category={catalogItem.category}
                    alt={catalogItem.nameFa}
                    size="sm"
                  />
                  <span className="text-[#1c1d1b] font-medium">
                    {catalogItem.nameFa}
                  </span>
                  {inPantry && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#f1f7eb] text-[#456b20]">
                      در خانه
                    </span>
                  )}
                </div>
                <span className="text-[#62645c] text-xs sm:text-sm">
                  {formatQuantityWithUnitFa(scaledQty, ing.unit)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Preparation Steps */}
      {recipe.preparationStepsFa.length > 0 && (
        <div className="border border-[#ecebe6] rounded-2xl p-4 bg-white">
          <h3 className="text-sm font-bold text-[#1c1d1b] mb-3">طرز تهیه</h3>
          <ol className="space-y-2.5 text-xs sm:text-sm text-[#62645c] leading-relaxed">
            {recipe.preparationStepsFa.map((stepText, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#f1f7eb] text-[#456b20] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {toPersianDigits(i + 1)}
                </span>
                <span>{stepText}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Add to Weekly Plan */}
      <div className="border border-[#ecebe6] rounded-2xl p-4 bg-white">
        <p className="text-xs font-semibold text-[#62645c] mb-3">
          افزودن به برنامه هفته
        </p>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <select
            aria-label="انتخاب روز هفته"
            value={targetDay}
            onChange={(e) => setTargetDay(e.target.value as WeekdayId)}
            className="h-9 px-3 rounded-lg border border-[#ecebe6] bg-white text-sm text-[#1c1d1b] focus:outline-none focus:ring-2 focus:ring-[#6da338]"
          >
            {WEEKDAY_ORDER.map((day) => (
              <option key={day} value={day}>
                {WEEKDAY_LABELS_FA[day]}
              </option>
            ))}
          </select>

          <select
            aria-label="انتخاب وعده"
            value={targetSlot}
            onChange={(e) => setTargetSlot(e.target.value as MealSlot)}
            className="h-9 px-3 rounded-lg border border-[#ecebe6] bg-white text-sm text-[#1c1d1b] focus:outline-none focus:ring-2 focus:ring-[#6da338]"
          >
            {MEAL_SLOT_ORDER.map((slot) => (
              <option key={slot} value={slot}>
                {MEAL_SLOT_LABELS_FA[slot]}
              </option>
            ))}
          </select>

          <Button
            variant="primary"
            className="sm:ms-auto"
            onClick={() => {
              onAddToPlan(targetDay, targetSlot, recipe.id, servings);
              onClose();
            }}
          >
            <CalendarPlus className="w-4 h-4" />
            <span>
              {existingRecipe ? "جایگزینی در برنامه" : "افزودن به برنامه"}
            </span>
          </Button>
        </div>
        {existingRecipe && existingRecipe.id !== recipe.id && (
          <p className="text-xs text-[#b45309] mt-2">
            در این وعده هم‌اکنون «{existingRecipe.nameFa}» ثبت شده است و جایگزین می‌شود.
          </p>
        )}
      </div>
    </div>
  );
}
