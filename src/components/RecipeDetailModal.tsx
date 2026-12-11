"use client";

import React, { useState } from "react";
import { Clock, Minus, Plus, Users, CalendarPlus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DishImage } from "@/components/ui/DishImage";
import { IngredientIcon } from "@/components/ui/IngredientIcon";
import { Modal } from "@/components/ui/Modal";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { calculateRecipeCost } from "@/lib/budget";
import { formatMinutesFa, formatToman, toPersianDigits } from "@/lib/format";
import { formatQuantityWithUnitFa } from "@/lib/units";
import type { MealSlot, Recipe, WeekdayId } from "@/lib/types";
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
  defaultServings: number;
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
  defaultServings,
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
        defaultServings={defaultServings}
        customPricesToman={customPricesToman}
        onAddToPlan={onAddToPlan}
      />
    </Modal>
  );
}

function RecipeDetailContent({
  recipe,
  onClose,
  defaultServings,
  customPricesToman,
  onAddToPlan,
}: Omit<RecipeDetailModalProps, "recipe"> & { recipe: Recipe }) {
  const [servings, setServings] = useState(defaultServings);
  const [targetDay, setTargetDay] = useState<WeekdayId>("shanbeh");
  const [targetSlot, setTargetSlot] = useState<MealSlot>(
    recipe.category === "breakfast" ? "breakfast" : "lunch"
  );

  const scale = servings / Math.max(1, recipe.servings);
  const estimatedCost = calculateRecipeCost(
    recipe,
    servings,
    INGREDIENT_CATALOG_MAP,
    customPricesToman
  );

  return (
    <div className="space-y-5">
        {/* Compact Dish Photo */}
        <div className="h-44 sm:h-52 w-full rounded-xl overflow-hidden bg-[#f3f3ef] border border-[#ecebe6]">
          <DishImage src={recipe.image} alt={recipe.nameFa} />
        </div>

        {/* Description & Badges */}
        <div>
          <p className="text-sm text-[#52525b] leading-relaxed">
            {recipe.descriptionFa}
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <Badge variant="neutral">
              <Clock className="w-3.5 h-3.5" />
              <span>
                آماده‌سازی و پخت:{" "}
                {formatMinutesFa(recipe.prepTimeMinutes + recipe.cookTimeMinutes)}
              </span>
            </Badge>
            <Badge variant="accent">
              هزینه تخمینی ({toPersianDigits(servings)} نفر):{" "}
              {formatToman(estimatedCost)}
            </Badge>
            {recipe.dietaryTags.map((tag) => (
              <Badge key={tag} variant="outline">
                {DIETARY_TAG_LABELS_FA[tag]}
              </Badge>
            ))}
          </div>
        </div>

        {/* Serving Adjuster & Ingredients */}
        <div className="border border-[#e7e5e4] rounded-xl p-4 bg-[#faf9f6]">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#e7e5e4]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#18181b]">
              <Users className="w-4 h-4 text-[#2f6f4e]" />
              <span>مواد لازم</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#71717a]">تعداد نفرات:</span>
              <button
                type="button"
                onClick={() => setServings((s) => Math.max(1, s - 1))}
                aria-label="کاهش نفرات"
                className="w-7 h-7 rounded-lg border border-[#e7e5e4] bg-white flex items-center justify-center hover:bg-[#f4f2ed] cursor-pointer"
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
                className="w-7 h-7 rounded-lg border border-[#e7e5e4] bg-white flex items-center justify-center hover:bg-[#f4f2ed] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <ul className="divide-y divide-[#e7e5e4] mt-1">
            {recipe.ingredients.map((ing, idx) => {
              const catalogItem = INGREDIENT_CATALOG_MAP.get(ing.ingredientId);
              if (!catalogItem) return null;
              const scaledQty = ing.quantity * scale;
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
          <div className="border border-[#ecebe6] rounded-xl p-4 bg-white">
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
        <div className="border border-[#e7e5e4] rounded-xl p-4 bg-white">
          <p className="text-xs font-semibold text-[#52525b] mb-3">
            افزودن این غذا به برنامه هفته
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <select
              aria-label="انتخاب روز هفته"
              value={targetDay}
              onChange={(e) => setTargetDay(e.target.value as WeekdayId)}
              className="h-9 px-3 rounded-lg border border-[#e7e5e4] bg-white text-sm text-[#18181b] focus:outline-none focus:ring-2 focus:ring-[#2f6f4e]"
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
              className="h-9 px-3 rounded-lg border border-[#e7e5e4] bg-white text-sm text-[#18181b] focus:outline-none focus:ring-2 focus:ring-[#2f6f4e]"
            >
              {MEAL_SLOT_ORDER.map((slot) => (
                <option key={slot} value={slot}>
                  {MEAL_SLOT_LABELS_FA[slot]}
                </option>
              ))}
            </select>

            <Button
              variant="primary"
              className="sm:mr-auto"
              onClick={() => {
                onAddToPlan(targetDay, targetSlot, recipe.id, servings);
                onClose();
              }}
            >
              <CalendarPlus className="w-4 h-4" />
              <span>افزودن به برنامه</span>
            </Button>
          </div>
        </div>
      </div>
  );
}
