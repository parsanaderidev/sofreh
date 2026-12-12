"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Clock, Search, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { MealIllustration } from "@/components/ui/MealIllustration";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { RECIPES } from "@/data/recipes";
import { calculateRecipeCost } from "@/lib/budget";
import { formatMinutesFa, formatToman, toPersianDigits } from "@/lib/format";
import { isRecipeAllowedForHousehold } from "@/lib/recommender";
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
  "international",
  "snack",
];

export function RecipesView({
  household,
  customPricesToman,
  onSelectRecipe,
}: RecipesViewProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | RecipeCategory>("all");
  const [onlyCompatible, setOnlyCompatible] = useState(false);

  const filteredRecipes = useMemo(() => {
    const q = query.trim();
    return RECIPES.filter((recipe) => {
      if (
        onlyCompatible &&
        !isRecipeAllowedForHousehold(recipe, household, INGREDIENT_CATALOG_MAP)
      ) {
        return false;
      }
      if (category !== "all" && recipe.category !== category) return false;
      if (!q) return true;
      if (recipe.nameFa.includes(q) || recipe.descriptionFa.includes(q)) {
        return true;
      }
      return recipe.ingredients.some((ing) =>
        INGREDIENT_CATALOG_MAP.get(ing.ingredientId)?.nameFa.includes(q)
      );
    });
  }, [query, category, onlyCompatible, household]);

  return (
    <div className="space-y-5">
      {/* Search & Filters */}
      <Card padding="md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-[#1c1d1b]">
              دستور غذاها
            </h1>
            <p className="text-xs text-[#62645c] mt-0.5">
              {toPersianDigits(filteredRecipes.length)} غذا · هزینه هر غذا برای{" "}
              {toPersianDigits(household.membersCount)} نفر محاسبه شده است.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#84867e] absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی غذا یا ماده اولیه..."
                className="w-full h-10 ps-9 pe-8 rounded-xl border border-[#ecebe6] bg-[#fafaf8] text-sm focus:outline-none focus:ring-2 focus:ring-[#6da338] focus:bg-white"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="پاک‌کردن جستجو"
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-[#84867e] hover:text-[#1c1d1b] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setOnlyCompatible((v) => !v)}
              className={`h-10 px-3 rounded-xl border text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                onlyCompatible
                  ? "bg-[#f1f7eb] border-[#6da338] text-[#456b20]"
                  : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#fafaf8]"
              }`}
            >
              سازگار با رژیم و محدودیت من
            </button>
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
                    ? "bg-[#1c1d1b] text-white border-[#1c1d1b]"
                    : "bg-white text-[#62645c] border-[#ecebe6] hover:bg-[#f3f3ef]"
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
          <p className="text-sm font-semibold text-[#1c1d1b]">
            غذایی مطابق با فیلترهای شما پیدا نشد
          </p>
          <p className="text-xs text-[#62645c] mt-1">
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
            const compatible = isRecipeAllowedForHousehold(
              recipe,
              household,
              INGREDIENT_CATALOG_MAP
            );

            return (
              <button
                key={recipe.id}
                type="button"
                onClick={() => onSelectRecipe(recipe)}
                className="group text-right bg-white border border-[#ecebe6] hover:border-[#dcdad3] rounded-2xl overflow-hidden flex flex-col transition-colors cursor-pointer"
              >
                <div className="w-full bg-[#f7f7f5] relative">
                  <MealIllustration
                    src={recipe.image}
                    fallbackKey={recipe.illustrationKey}
                    alt={recipe.nameFa}
                    size="card"
                  />
                  <span className="absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/95 text-[#1c1d1b] border border-[#ecebe6]">
                    {RECIPE_CATEGORY_LABELS_FA[recipe.category]}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3 w-full">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-sm sm:text-base font-bold text-[#1c1d1b] group-hover:text-[#5b8c2c] transition-colors">
                        {recipe.nameFa}
                      </h2>
                      {!compatible && (
                        <span
                          title="دارای تفاوت با محدودیت‌ها یا وسایل انتخابی شما"
                          className="text-[#b45309] shrink-0"
                        >
                          <AlertTriangle className="w-4 h-4" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#62645c] mt-1.5 line-clamp-2 leading-relaxed">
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
