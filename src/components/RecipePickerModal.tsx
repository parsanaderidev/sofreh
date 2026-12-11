"use client";

import React, { useMemo, useState } from "react";
import { Check, Clock, Search } from "lucide-react";
import { DishImage } from "@/components/ui/DishImage";
import { Modal } from "@/components/ui/Modal";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { RECIPES } from "@/data/recipes";
import { calculateRecipeCost } from "@/lib/budget";
import { formatMinutesFa, formatToman, toPersianDigits } from "@/lib/format";
import type { MealSlot, RecipeCategory, WeekdayId } from "@/lib/types";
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
  householdMembers: number;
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
];

export function RecipePickerModal({
  open,
  onClose,
  day,
  slot,
  currentRecipeId,
  householdMembers,
  customPricesToman,
  onSelectRecipe,
}: RecipePickerModalProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | RecipeCategory>("all");

  const filtered = useMemo(() => {
    const q = query.trim();
    return RECIPES.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (!q) return true;
      return r.nameFa.includes(q) || r.descriptionFa.includes(q);
    });
  }, [query, category]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`انتخاب غذا برای ${MEAL_SLOT_LABELS_FA[slot]} ${WEEKDAY_LABELS_FA[day]}`}
      subtitle={`هزینه تخمینی برای ${toPersianDigits(householdMembers)} نفر محاسبه شده است`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#71717a] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی نام غذا..."
            className="w-full h-10 pr-9 pl-3 rounded-xl border border-[#e7e5e4] bg-[#faf9f6] text-sm focus:outline-none focus:ring-2 focus:ring-[#2f6f4e] focus:bg-white"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#18181b] text-white border-[#18181b]"
                    : "bg-white text-[#52525b] border-[#e7e5e4] hover:bg-[#f4f2ed]"
                }`}
              >
                {cat === "all" ? "همه" : RECIPE_CATEGORY_LABELS_FA[cat]}
              </button>
            );
          })}
        </div>

        {/* Recipe List */}
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#71717a]">
            غذایی با این جستجو پیدا نشد.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[52vh] overflow-y-auto pl-1">
            {filtered.map((recipe) => {
              const isSelected = recipe.id === currentRecipeId;
              const cost = calculateRecipeCost(
                recipe,
                householdMembers,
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
                  className={`flex items-center gap-3 p-2.5 rounded-xl border text-right transition-colors cursor-pointer ${
                    isSelected
                      ? "border-[#2f6f4e] bg-[#ecf5f0]/60"
                      : "border-[#e7e5e4] bg-white hover:bg-[#faf9f6]"
                  }`}
                >
                  <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-[#f4f2ed]">
                    <DishImage src={recipe.image} alt={recipe.nameFa} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#18181b] truncate">
                        {recipe.nameFa}
                      </span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-[#2f6f4e] shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#71717a] mt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatMinutesFa(
                          recipe.prepTimeMinutes + recipe.cookTimeMinutes
                        )}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#2f6f4e] mt-1">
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
