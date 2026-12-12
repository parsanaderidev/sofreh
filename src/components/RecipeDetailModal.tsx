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
    <div className="space-y-6">
      {/* Cohesive Soft-3D Meal Illustration */}
      <MealIllustration
        src={recipe.image}
        fallbackKey={recipe.illustrationKey}
        alt={recipe.nameFa}
        size="hero"
      />

      {/* Description & Metadata */}
      <div>
        <p className="text-sm text-[#5c534a] leading-relaxed">
          {recipe.descriptionFa}
        </p>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <Badge variant="neutral">
            <Clock strokeWidth={1.75} className="w-3.5 h-3.5" />
            <span>
              زمان آماده‌سازی و پخت:{" "}
              {formatMinutesFa(recipe.prepTimeMinutes + recipe.cookTimeMinutes)}
            </span>
          </Badge>
          <Badge variant="accent">
            هزینهٔ تقریبی ({toPersianDigits(servings)} نفر):{" "}
            {formatToman(estimatedCost)}
          </Badge>
          {recipe.dietaryTags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="outline">
              {DIETARY_TAG_LABELS_FA[tag]}
            </Badge>
          ))}
        </div>
      </div>

      {/* Ingredients Section (Flat with Hairline Dividers) */}
      <div className="pt-4 border-t border-[#e4ddd0]">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1f1b18]">
            <Users className="w-4 h-4 text-[#3e6347]" />
            <span>
              مواد لازم (دستور پایه: {toPersianDigits(recipe.servings)} نفر)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#5c534a]">تعداد نفرات:</span>
            <button
              type="button"
              onClick={() => setServings((s) => Math.max(1, s - 1))}
              aria-label="کاهش نفرات"
              className="w-7 h-7 rounded-lg border border-[#e4ddd0] bg-[#faf7f2] flex items-center justify-center hover:bg-[#f3ede3] cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-9 text-center text-sm font-bold">
              {toPersianDigits(servings)}
            </span>
            <button
              type="button"
              onClick={() => setServings((s) => Math.min(20, s + 1))}
              aria-label="افزایش نفرات"
              className="w-7 h-7 rounded-lg border border-[#e4ddd0] bg-[#faf7f2] flex items-center justify-center hover:bg-[#f3ede3] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <ul className="divide-y divide-[#e4ddd0]">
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
                  <span className="text-[#1f1b18] font-medium">
                    {catalogItem.nameFa}
                  </span>
                  {inPantry && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#e8f0e8] text-[#315039]">
                      در منزل موجود
                    </span>
                  )}
                </div>
                <span className="text-[#5c534a] text-xs sm:text-sm">
                  {formatQuantityWithUnitFa(scaledQty, ing.unit)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Preparation Steps */}
      {recipe.preparationStepsFa.length > 0 && (
        <div className="pt-4 border-t border-[#e4ddd0]">
          <h3 className="text-sm font-bold text-[#1f1b18] mb-3">طرز تهیه</h3>
          <ol className="space-y-2.5 text-xs sm:text-sm text-[#5c534a] leading-relaxed">
            {recipe.preparationStepsFa.map((stepText, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-md bg-[#e8f0e8] text-[#315039] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {toPersianDigits(i + 1)}
                </span>
                <span>{stepText}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Add to Weekly Plan (Pill Selectors) */}
      <div className="pt-4 border-t border-[#e4ddd0] space-y-3">
        <p className="text-xs font-bold text-[#1f1b18]">
          افزودن به برنامه هفته
        </p>

        <div className="flex flex-wrap gap-1.5">
          {WEEKDAY_ORDER.map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => setTargetDay(day)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                targetDay === day
                  ? "bg-[#3e6347] text-[#fffdf9] border-[#3e6347]"
                  : "bg-[#faf7f2] text-[#5c534a] border-[#e4ddd0] hover:bg-[#f3ede3]"
              }`}
            >
              {WEEKDAY_LABELS_FA[day]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap gap-1.5">
            {MEAL_SLOT_ORDER.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setTargetSlot(slot)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  targetSlot === slot
                    ? "bg-[#f7ece2] text-[#b86b35] border-[#ebd2bd]"
                    : "bg-[#faf7f2] text-[#5c534a] border-[#e4ddd0] hover:bg-[#f3ede3]"
                }`}
              >
                {MEAL_SLOT_LABELS_FA[slot]}
              </button>
            ))}
          </div>

          <Button
            variant="primary"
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
          <p className="text-xs text-[#b86b35]">
            در این وعده هم‌اکنون «{existingRecipe.nameFa}» ثبت شده است و جایگزین می‌شود.
          </p>
        )}
      </div>
    </div>
  );
}
