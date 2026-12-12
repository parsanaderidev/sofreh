"use client";

import React, { useMemo, useState } from "react";
import { Check, Clock, Search } from "lucide-react";
import { AppIcon } from "@/components/ui/AppIcon";
import { MealIllustration } from "@/components/ui/MealIllustration";
import { Modal } from "@/components/ui/Modal";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { RECIPES } from "@/data/recipes";
import { calculateRecipeCost } from "@/lib/budget";
import { formatMinutesFa, formatToman, toPersianDigits } from "@/lib/format";
import { isRecipeAllowedForHousehold } from "@/lib/recommender";
import type {
  HouseholdSettings,
  MealSlot,
  RecipeCategory,
  WeekdayId,
} from "@/lib/types";
import {
  MEAL_SLOT_LABELS_FA,
  RECIPE_CATEGORY_LABELS_FA,
  WEEKDAY_LABELS_FA,
} from "@/lib/types";

interface RecipePickerModalProps {
  open: boolean;
  onClose: () => void;
  day: WeekdayId;
  slot: MealSlot;
  currentRecipeId?: string;
  household: HouseholdSettings;
  customPricesToman: Record<string, number>;
  onSelectRecipe: (recipeId: string) => void;
}

const CATEGORIES: ("all" | RecipeCategory)[] = [
  "all",
  "khoresht",
  "polo",
  "breakfast",
  "quick",
  "ash-soup",
  "vegetarian",
  "international",
  "snack",
];

export function RecipePickerModal({
  open,
  onClose,
  day,
  slot,
  currentRecipeId,
  household,
  customPricesToman,
  onSelectRecipe,
}: RecipePickerModalProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | RecipeCategory>("all");

  const filtered = useMemo(() => {
    const q = query.trim();
    const list = RECIPES.filter((r) => {
      if (!isRecipeAllowedForHousehold(r, household, INGREDIENT_CATALOG_MAP)) {
        return false;
      }
      if (category !== "all" && r.category !== category) return false;
      if (!q) return true;
      return r.nameFa.includes(q) || r.descriptionFa.includes(q);
    });

    return [...list].sort((a, b) => {
      const aMatch = a.mealTypes.includes(slot) ? 0 : 1;
      const bMatch = b.mealTypes.includes(slot) ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [query, category, household, slot]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`انتخاب غذا برای ${MEAL_SLOT_LABELS_FA[slot]} ${WEEKDAY_LABELS_FA[day]}`}
      subtitle={`برآورد هزینه برای ${toPersianDigits(household.membersCount)} نفر (متناسب با تنظیمات سفره)`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="relative">
          <AppIcon
            icon={Search}
            size="md"
            className="text-[#91877c] absolute start-3 top-1/2 -translate-y-1/2"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی نام غذا..."
            className="w-full h-10 ps-9 pe-3 rounded-lg border border-[#e5ddd0] bg-[#fbf8f3] text-sm focus:outline-none focus:ring-2 focus:ring-[#146c70] focus:bg-[#ffffff]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#146c70] text-[#ffffff] border-[#146c70]"
                    : "bg-[#ffffff] text-[#635b52] border-[#e5ddd0] hover:bg-[#f3ede2]"
                }`}
              >
                {cat === "all" ? "همه" : RECIPE_CATEGORY_LABELS_FA[cat]}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#635b52]">
            غذایی با این مشخصات پیدا نشد.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[52vh] overflow-y-auto pe-1">
            {filtered.map((recipe) => {
              const isSelected = recipe.id === currentRecipeId;
              const cost = calculateRecipeCost(
                recipe,
                household.membersCount,
                INGREDIENT_CATALOG_MAP,
                customPricesToman
              );
              return (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => {
                    onSelectRecipe(recipe.id);
                    onClose();
                  }}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-right transition-colors cursor-pointer ${
                    isSelected
                      ? "border-[#146c70] bg-[#e6f2f2]/60"
                      : "border-[#e5ddd0] bg-[#ffffff] hover:bg-[#fbf8f3]"
                  }`}
                >
                  <MealIllustration
                    src={recipe.image}
                    fallbackKey={recipe.illustrationKey}
                    alt={recipe.nameFa}
                    size="lg"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#1d1b19] truncate">
                        {recipe.nameFa}
                      </span>
                      {isSelected && (
                        <AppIcon
                          icon={Check}
                          size="md"
                          className="text-[#146c70]"
                        />
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#635b52] mt-1">
                      <span className="inline-flex items-center gap-1">
                        <AppIcon icon={Clock} size="sm" />
                        {formatMinutesFa(
                          recipe.prepTimeMinutes + recipe.cookTimeMinutes
                        )}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#146c70] mt-1">
                      {formatToman(cost)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
