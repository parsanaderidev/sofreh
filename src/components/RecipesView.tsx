"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Clock, Search, X } from "lucide-react";
import { AppIcon } from "@/components/ui/AppIcon";
import { MealIllustration } from "@/components/ui/MealIllustration";
import { Select, type SelectOption } from "@/components/ui/Select";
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

type SortMode = "default" | "cheapest" | "fastest";

const SORT_OPTIONS: SelectOption<SortMode>[] = [
  { value: "default", label: "مرتب‌سازی: پیشنهادی" },
  { value: "cheapest", label: "اقتصادی‌ترین" },
  { value: "fastest", label: "سریع‌ترین" },
];

export function RecipesView({
  household,
  customPricesToman,
  onSelectRecipe,
}: RecipesViewProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | RecipeCategory>("all");
  const [onlyCompatible, setOnlyCompatible] = useState(false);
  const [sortBy, setSortBy] = useState<SortMode>("default");

  const filteredRecipes = useMemo(() => {
    const q = query.trim();
    const list = RECIPES.filter((recipe) => {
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

    if (sortBy === "cheapest") {
      return [...list].sort(
        (a, b) =>
          calculateRecipeCost(
            a,
            household.membersCount,
            INGREDIENT_CATALOG_MAP,
            customPricesToman
          ) -
          calculateRecipeCost(
            b,
            household.membersCount,
            INGREDIENT_CATALOG_MAP,
            customPricesToman
          )
      );
    }
    if (sortBy === "fastest") {
      return [...list].sort(
        (a, b) =>
          a.prepTimeMinutes +
          a.cookTimeMinutes -
          (b.prepTimeMinutes + b.cookTimeMinutes)
      );
    }
    return list;
  }, [query, category, onlyCompatible, sortBy, household, customPricesToman]);

  return (
    <div className="space-y-6">
      {/* Editorial Header & Toolbar */}
      <header className="space-y-4 pb-4 border-b border-[#e4ddd0]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1f1b18]">
              دستور غذاها
            </h1>
            <p className="text-xs sm:text-sm text-[#5c534a] mt-0.5">
              {toPersianDigits(filteredRecipes.length)} غذا · برآورد هزینه برای{" "}
              {toPersianDigits(household.membersCount)} نفر
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-60">
              <AppIcon
                icon={Search}
                size="md"
                className="text-[#8c8276] absolute start-3 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی غذا یا ماده اولیه..."
                className="w-full h-9 ps-9 pe-8 rounded-lg border border-[#e4ddd0] bg-[#fffdf9] text-sm focus:outline-none focus:ring-2 focus:ring-[#3e6347]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="پاک‌کردن جستجو"
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-[#8c8276] hover:text-[#1f1b18] cursor-pointer"
                >
                  <AppIcon icon={X} size="sm" />
                </button>
              )}
            </div>

            <Select
              value={sortBy}
              onChange={setSortBy}
              options={SORT_OPTIONS}
              ariaLabel="مرتب‌سازی"
              className="w-44"
            />

            <button
              type="button"
              onClick={() => setOnlyCompatible((v) => !v)}
              className={`h-9 px-3 rounded-lg border text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                onlyCompatible
                  ? "bg-[#e8f0e8] border-[#3e6347] text-[#315039]"
                  : "bg-[#fffdf9] border-[#e4ddd0] text-[#5c534a] hover:bg-[#f3ede3]"
              }`}
            >
              متناسب با تنظیمات سفره
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#3e6347] text-[#fffdf9] border-[#3e6347]"
                    : "bg-[#fffdf9] text-[#5c534a] border-[#e4ddd0] hover:bg-[#f3ede3]"
                }`}
              >
                {cat === "all" ? "همه غذاها" : RECIPE_CATEGORY_LABELS_FA[cat]}
              </button>
            );
          })}
        </div>
      </header>

      {/* Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="bg-[#fffdf9] border border-[#e4ddd0] rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-[#1f1b18]">
            غذایی مطابق با فیلترهای شما پیدا نشد
          </p>
          <p className="text-xs text-[#5c534a] mt-1">
            عبارت دیگری امتحان کنید یا دسته‌بندی را روی «همه غذاها» بگذارید.
          </p>
        </div>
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
                className="group text-right bg-[#fffdf9] border border-[#e4ddd0] hover:border-[#d3c9b8] rounded-xl overflow-hidden flex flex-col transition-colors cursor-pointer"
              >
                <div className="w-full relative">
                  <MealIllustration
                    src={recipe.image}
                    fallbackKey={recipe.illustrationKey}
                    alt={recipe.nameFa}
                    size="card"
                  />
                  <span className="absolute top-2.5 start-2.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#fffdf9]/95 text-[#1f1b18] border border-[#e4ddd0]">
                    {RECIPE_CATEGORY_LABELS_FA[recipe.category]}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3 w-full">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-sm sm:text-base font-bold text-[#1f1b18] group-hover:text-[#3e6347] transition-colors">
                        {recipe.nameFa}
                      </h2>
                      {!compatible && (
                        <span
                          title="با محدودیت‌ها یا وسایل آشپزخانهٔ شما هم‌خوانی ندارد"
                          className="text-[#b86b35] shrink-0"
                        >
                          <AppIcon icon={AlertTriangle} size="md" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5c534a] mt-1.5 line-clamp-2 leading-relaxed">
                      {recipe.descriptionFa}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#e4ddd0] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs text-[#5c534a]">
                      <AppIcon
                        icon={Clock}
                        size="sm"
                        className="text-[#8c8276]"
                      />
                      {formatMinutesFa(
                        recipe.prepTimeMinutes + recipe.cookTimeMinutes
                      )}
                    </span>
                    <span className="text-xs font-bold text-[#3e6347]">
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
