"use client";

import React, { useMemo, useState } from "react";
import { Clock, Search, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { DishImage } from "@/components/ui/DishImage";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { RECIPES } from "@/data/recipes";
import { calculateRecipeCost } from "@/lib/budget";
import { formatMinutesFa, formatToman, toPersianDigits } from "@/lib/format";
import type { HouseholdSettings, Recipe, RecipeCategory } from "@/lib/types";
import { RECIPE_CATEGORY_LABELS_FA } from "@/lib/types";

interface RecipesViewProps {
  household: HouseholdSettings;
  customPricesToman: Record<string, number>;
  onSelectRecipe: (recipe: Recipe) => void;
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

export function RecipesView({
  household,
  customPricesToman,
  onSelectRecipe,
}: RecipesViewProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | RecipeCategory>("all");

  const filteredRecipes = useMemo(() => {
    const q = query.trim();
    return RECIPES.filter((recipe) => {
      if (category !== "all" && recipe.category !== category) return false;
      if (!q) return true;
      if (recipe.nameFa.includes(q) || recipe.descriptionFa.includes(q)) {
        return true;
      }
      return recipe.ingredients.some((ing) =>
        INGREDIENT_CATALOG_MAP.get(ing.ingredientId)?.nameFa.includes(q)
      );
    });
  }, [query, category]);

  const hasDislikedIngredient = (recipe: Recipe): boolean => {
    if (household.dislikedIngredients.length === 0) return false;
    return recipe.ingredients.some((ing) => {
      const name = INGREDIENT_CATALOG_MAP.get(ing.ingredientId)?.nameFa ?? "";
      return household.dislikedIngredients.some((d) => name.includes(d));
    });
  };

  return (
    <div className="space-y-5">
      {/* Search & Filters */}
      <Card padding="md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-[#18181b]">
              دستور غذاهای ایرانی
            </h1>
            <p className="text-xs text-[#71717a] mt-0.5">
              {toPersianDigits(RECIPES.length)} غذای اصیل و روزمره؛ هزینه هر غذا برای{" "}
              {toPersianDigits(household.membersCount)} نفر محاسبه شده است.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#71717a] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی غذا یا ماده اولیه..."
              className="w-full h-10 pr-9 pl-3 rounded-xl border border-[#e7e5e4] bg-[#faf9f6] text-sm focus:outline-none focus:ring-2 focus:ring-[#2f6f4e] focus:bg-white"
            />
          </div>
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
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#18181b] text-white border-[#18181b]"
                    : "bg-white text-[#52525b] border-[#e7e5e4] hover:bg-[#f4f2ed]"
                }`}
              >
                {cat === "all" ? "همه غذاها" : RECIPE_CATEGORY_LABELS_FA[cat]}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Grid */}
      {filteredRecipes.length === 0 ? (
        <Card padding="lg" className="text-center">
          <p className="text-sm font-semibold text-[#18181b]">
            غذایی مطابق با جستجوی شما پیدا نشد
          </p>
          <p className="text-xs text-[#71717a] mt-1">
            عبارت دیگری امتحان کنید یا فیلتر دسته‌بندی را روی «همه غذاها» بگذارید.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRecipes.map((recipe) => {
            const cost = calculateRecipeCost(
              recipe,
              household.membersCount,
              INGREDIENT_CATALOG_MAP,
              customPricesToman
            );
            const hasDisliked = hasDislikedIngredient(recipe);

            return (
              <button
                key={recipe.id}
                type="button"
                onClick={() => onSelectRecipe(recipe)}
                className="group text-right bg-white border border-[#e7e5e4] hover:border-[#d6d3cd] rounded-xl overflow-hidden flex flex-col transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] w-full bg-[#f4f2ed] overflow-hidden relative">
                  <DishImage
                    src={recipe.image}
                    alt={recipe.nameFa}
                    className="group-hover:scale-[1.02] transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/95 text-[#18181b] border border-[#e7e5e4]">
                    {RECIPE_CATEGORY_LABELS_FA[recipe.category]}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3 w-full">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-sm sm:text-base font-bold text-[#18181b] group-hover:text-[#2f6f4e] transition-colors">
                        {recipe.nameFa}
                      </h2>
                      {hasDisliked && (
                        <span
                          title="شامل ماده غذایی نامطلوب انتخابی شما"
                          className="text-[#b45309] shrink-0"
                        >
                          <AlertTriangle className="w-4 h-4" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#71717a] mt-1.5 line-clamp-2 leading-relaxed">
                      {recipe.descriptionFa}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#ecebe6] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs text-[#62645c]">
                      <Clock className="w-3.5 h-3.5 text-[#84867e]" />
                      {formatMinutesFa(
                        recipe.prepTimeMinutes + recipe.cookTimeMinutes
                      )}
                    </span>
                    <span className="text-xs font-bold text-[#5b8c2c]">
                      {formatToman(cost)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
