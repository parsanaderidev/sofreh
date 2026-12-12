"use client";

import React, { useState } from "react";
import {
  SofrehCalendarPlusIcon,
  SofrehClockIcon,
  SofrehMinusIcon,
  SofrehPlusIcon,
  SofrehUsersIcon,
} from "@/components/ui/SofrehIcons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { IngredientIcon } from "@/components/ui/IngredientIcon";
import { MealIllustration } from "@/components/ui/MealIllustration";
import { Modal } from "@/components/ui/Modal";
import { ShamsehDivider } from "@/components/ui/PersianOrnaments";
import { Select } from "@/components/ui/Select";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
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
  customPricesToman,
  onAddToPlan,
}: RecipeDetailModalProps) {
  const [servings, setServings] = useState<number>(household.membersCount || 4);
  const [targetDay, setTargetDay] = useState<WeekdayId>("shanbeh");
  const [targetSlot, setTargetSlot] = useState<MealSlot>("lunch");

  if (!recipe) return null;

  const estimatedCost = calculateRecipeCost(
    recipe,
    servings,
    INGREDIENT_CATALOG_MAP,
    customPricesToman
  );
  const scaleFactor = servings / recipe.servings;

  const dayOptions = WEEKDAY_ORDER.map((d) => ({
    value: d,
    label: WEEKDAY_LABELS_FA[d],
  }));

  const slotOptions = MEAL_SLOT_ORDER.map((s) => ({
    value: s,
    label: MEAL_SLOT_LABELS_FA[s],
  }));

  return (
    <Modal
      open={Boolean(recipe)}
      onClose={onClose}
      title={recipe.nameFa}
      subtitle={RECIPE_CATEGORY_LABELS_FA[recipe.category]}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-6">
        {/* Warm Sand Editorial Hero */}
        <div className="rounded-[12px] bg-[#F2ECE1]/70 border border-[#E5DDD0] p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5">
          <MealIllustration
            src={recipe.image}
            fallbackKey={recipe.illustrationKey}
            alt={recipe.nameFa}
            size="hero"
          />
          <div className="flex-1 space-y-3 text-center sm:text-start">
            <p className="text-[13px] text-[#545B56] leading-6">
              {recipe.descriptionFa}
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
              {recipe.dietaryTags.map((tag) => (
                <Badge key={tag} variant="herb">
                  {DIETARY_TAG_LABELS_FA[tag]}
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[#545B56] tabular-nums pt-1">
              <span className="inline-flex items-center gap-1">
                <SofrehClockIcon size={14} className="text-[#8A8E88]" />
                {formatMinutesFa(
                  recipe.prepTimeMinutes + recipe.cookTimeMinutes
                )}
              </span>
              <span className="inline-flex items-center gap-1">
                <SofrehUsersIcon size={14} className="text-[#8A8E88]" />
                {toPersianDigits(servings)} نفر
              </span>
              <span className="font-bold text-[#146C70]">
                برآورد: {formatToman(estimatedCost)}
              </span>
            </div>
          </div>
        </div>

        {/* Servings Stepper */}
        <div className="flex items-center justify-between bg-[#F9F6F0] border border-[#E5DDD0] px-4 py-2.5 rounded-[10px]">
          <span className="text-xs font-semibold text-[#1C201E]">
            تعداد نفرات
          </span>
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() => setServings((s) => Math.max(1, s - 1))}
              aria-label="کاهش نفرات"
              className="w-7 h-7 rounded-[7px] bg-[#FFFDF9] border border-[#E5DDD0] flex items-center justify-center text-[#1C201E] hover:border-[#146C70] cursor-pointer"
            >
              <SofrehMinusIcon size={14} />
            </button>
            <span className="text-xs font-bold min-w-[48px] text-center tabular-nums">
              {toPersianDigits(servings)} نفر
            </span>
            <button
              type="button"
              onClick={() => setServings((s) => Math.min(12, s + 1))}
              aria-label="افزایش نفرات"
              className="w-7 h-7 rounded-[7px] bg-[#FFFDF9] border border-[#E5DDD0] flex items-center justify-center text-[#1C201E] hover:border-[#146C70] cursor-pointer"
            >
              <SofrehPlusIcon size={14} />
            </button>
          </div>
        </div>

        {/* Ingredients */}
        <div>
          <ShamsehDivider label="مواد لازم" className="mb-3" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 divide-y divide-[#E5DDD0]/70 sm:divide-y-0 sm:gap-y-2">
            {recipe.ingredients.map((item) => {
              const catalog = INGREDIENT_CATALOG_MAP.get(item.ingredientId);
              if (!catalog) return null;
              const qty = item.quantity * scaleFactor;
              return (
                <div
                  key={item.ingredientId}
                  className="flex items-center justify-between gap-2 py-2 sm:py-1.5 sm:border-b sm:border-[#E5DDD0]/70"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <IngredientIcon
                      ingredientId={item.ingredientId}
                      category={catalog.category}
                      alt={catalog.nameFa}
                      size="sm"
                    />
                    <span className="text-xs font-medium text-[#1C201E] truncate">
                      {catalog.nameFa}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#545B56] tabular-nums shrink-0">
                    {formatQuantityWithUnitFa(qty, item.unit)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Steps */}
        <div>
          <ShamsehDivider label="مراحل پخت" className="mb-3" />
          <ol className="space-y-3">
            {recipe.preparationStepsFa.map((step, index) => (
              <li
                key={index}
                className="flex items-start gap-3 text-[13px] text-[#1C201E] leading-6"
              >
                <span className="w-6 h-6 rounded-[7px] bg-[#146C70] text-[#FFFDF9] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {toPersianDigits(index + 1)}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Add to Weekly Plan Bar */}
        <div className="pt-4 border-t border-[#E5DDD0] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="grid grid-cols-2 gap-2 flex-1">
            <Select<WeekdayId>
              value={targetDay}
              onChange={setTargetDay}
              options={dayOptions}
              ariaLabel="انتخاب روز هفته"
            />
            <Select<MealSlot>
              value={targetSlot}
              onChange={setTargetSlot}
              options={slotOptions}
              ariaLabel="انتخاب وعده"
            />
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              onAddToPlan(targetDay, targetSlot, recipe.id, servings);
              onClose();
            }}
          >
            <SofrehCalendarPlusIcon size={16} />
            <span>افزودن به برنامه</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
