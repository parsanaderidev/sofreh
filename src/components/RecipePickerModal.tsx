"use client";

import React, { useMemo, useState } from "react";
import { Check, Clock, Search } from "lucide-react";
import { AppIcon } from "@/components/ui/AppIcon";
import { MealIllustration } from "@/components/ui/MealIllustration";
import { Modal } from "@/components/ui/Modal";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { RECIPES } from "@/data/recipes";
import { calculateRecipeCost } from "@/lib/budget";
import { formatMinutesFa, formatToman } from "@/lib/format";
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

  const filteredRecipes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RECIPES.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (q && !r.nameFa.toLowerCase().includes(q)) return false;
      return isRecipeAllowedForHousehold(r, household, INGREDIENT_CATALOG_MAP);
    });
  }, [query, category, household]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`انتخاب غذا برای ${MEAL_SLOT_LABELS_FA[slot]} ${WEEKDAY_LABELS_FA[day]}`}
      subtitle="غذاها متناسب با محدودیت‌ها و سلیقهٔ خانواده فیلتر شده‌اند"
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="relative flex items-center">
          <AppIcon
            icon={Search}
            size="sm"
            className="text-[#8A8E88] absolute start-3 pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی نام غذا..."
            className="w-full h-10 ps-9 pe-3 rounded-[10px] bg-[#F9F6F0] border border-[#E5DDD0] text-sm text-[#1C201E] placeholder:text-[#8A8E88] focus:outline-none focus:border-[#146C70]"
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
                className={`shrink-0 px-3 py-1.5 rounded-[8px] text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#146C70] text-[#FFFDF9]"
                    : "bg-[#F2ECE1]/70 text-[#545B56] hover:bg-[#F2ECE1] hover:text-[#1C201E]"
                }`}
              >
                {cat === "all" ? "همه" : RECIPE_CATEGORY_LABELS_FA[cat]}
              </button>
            );
          })}
        </div>

        <div className="divide-y divide-[#E5DDD0] max-h-[52vh] overflow-y-auto">
          {filteredRecipes.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#545B56]">
              غذایی با این فیلتر یافت نشد.
            </p>
          ) : (
            filteredRecipes.map((recipe) => {
              const isCurrent = recipe.id === currentRecipeId;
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
                  onClick={() => onSelectRecipe(recipe.id)}
                  className={`w-full flex items-center justify-between gap-3 py-3 px-2 rounded-[10px] text-start transition-colors cursor-pointer ${
                    isCurrent ? "bg-[#E7F2F2]/70" : "hover:bg-[#F2ECE1]/50"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MealIllustration
                      src={recipe.image}
                      fallbackKey={recipe.illustrationKey}
                      alt={recipe.nameFa}
                      size="md"
                    />
                    <div className="min-w-0">
                      <span className="block text-sm font-bold text-[#1C201E] truncate">
                        {recipe.nameFa}
                      </span>
                      <span className="mt-0.5 flex items-center gap-2 text-xs text-[#545B56] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <AppIcon
                            icon={Clock}
                            size="xs"
                            className="text-[#8A8E88]"
                          />
                          {formatMinutesFa(
                            recipe.prepTimeMinutes + recipe.cookTimeMinutes
                          )}
                        </span>
                        <span>·</span>
                        <span className="font-medium text-[#1C201E]">
                          {formatToman(cost)}
                        </span>
                      </span>
                    </div>
                  </div>

                  {isCurrent && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#146C70] shrink-0">
                      <AppIcon icon={Check} size="sm" />
                      <span>فعلی</span>
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
}
