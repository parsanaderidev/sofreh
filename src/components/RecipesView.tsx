"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Clock, Search, X } from "lucide-react";
import { AppIcon } from "@/components/ui/AppIcon";
import { Badge } from "@/components/ui/Badge";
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
  const [sortMode, setSortMode] = useState<SortMode>("default");
  const [onlyCompatible, setOnlyCompatible] = useState(false);

  const recipesWithMeta = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = RECIPES.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (q && !r.nameFa.toLowerCase().includes(q) && !r.descriptionFa.toLowerCase().includes(q)) {
        return false;
      }
      if (onlyCompatible && !isRecipeAllowedForHousehold(r, household, INGREDIENT_CATALOG_MAP)) {
        return false;
      }
      return true;
    }).map((r) => ({
      recipe: r,
      cost: calculateRecipeCost(
        r,
        household.membersCount,
        INGREDIENT_CATALOG_MAP,
        customPricesToman
      ),
      totalMinutes: r.prepTimeMinutes + r.cookTimeMinutes,
      allowed: isRecipeAllowedForHousehold(r, household, INGREDIENT_CATALOG_MAP),
    }));

    if (sortMode === "cheapest") {
      list.sort((a, b) => a.cost - b.cost);
    } else if (sortMode === "fastest") {
      list.sort((a, b) => a.totalMinutes - b.totalMinutes);
    }

    return list;
  }, [query, category, sortMode, onlyCompatible, household, customPricesToman]);

  return (
    <div className="space-y-7">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold text-[#1C201E] tracking-tight">
            کتابچهٔ دستور غذاها
          </h1>
          <p className="mt-1 text-[13px] text-[#545B56]">
            {toPersianDigits(recipesWithMeta.length)} غذای منتخب با برآورد هزینه برای{" "}
            <span className="font-semibold text-[#1C201E] tabular-nums">
              {toPersianDigits(household.membersCount)} نفر
            </span>
          </p>
        </div>
      </div>

      {/* Search, Sort & Filter Controls */}
      <div className="space-y-3.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1 flex items-center">
            <AppIcon
              icon={Search}
              size="sm"
              className="text-[#8A8E88] absolute start-3 pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی نام غذا یا مادهٔ اولیه..."
              className="w-full h-9 ps-9 pe-8 rounded-[10px] bg-[#FFFDF9] border border-[#E5DDD0] text-[13px] text-[#1C201E] placeholder:text-[#8A8E88] focus:outline-none focus:border-[#146C70]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="پاک‌کردن جستجو"
                className="absolute end-2.5 text-[#8A8E88] hover:text-[#1C201E] cursor-pointer"
              >
                <AppIcon icon={X} size="xs" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Select<SortMode>
              value={sortMode}
              onChange={setSortMode}
              options={SORT_OPTIONS}
              className="w-44"
              ariaLabel="مرتب‌سازی دستورها"
            />
            <button
              type="button"
              onClick={() => setOnlyCompatible((p) => !p)}
              className={`h-9 px-3 rounded-[10px] border text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                onlyCompatible
                  ? "bg-[#E7F2F2] border-[#146C70] text-[#0F5558]"
                  : "bg-[#FFFDF9] border-[#E5DDD0] text-[#545B56] hover:border-[#D4C9B6]"
              }`}
            >
              سازگار با خانواده
            </button>
          </div>
        </div>

        {/* Category Tabs */}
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
      </div>

      {/* Editorial Recipe Grid — floating 3D illustrations, hairline separators */}
      {recipesWithMeta.length === 0 ? (
        <div className="py-14 text-center border-t border-[#E5DDD0]">
          <p className="text-sm font-medium text-[#545B56]">
            غذایی با این فیلتر پیدا نشد.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-8 border-t border-[#E5DDD0] pt-6">
          {recipesWithMeta.map(({ recipe, cost, totalMinutes, allowed }) => (
            <button
              key={recipe.id}
              type="button"
              onClick={() => onSelectRecipe(recipe)}
              className="group text-start flex flex-col pb-5 border-b border-[#E5DDD0] hover:border-[#146C70]/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-center py-3">
                <MealIllustration
                  src={recipe.image}
                  fallbackKey={recipe.illustrationKey}
                  alt={recipe.nameFa}
                  size="card"
                  className="group-hover:scale-[1.04] transition-transform duration-200"
                />
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <Badge variant="neutral">
                  {RECIPE_CATEGORY_LABELS_FA[recipe.category]}
                </Badge>
                {!allowed && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B85A3A]">
                    <AppIcon icon={AlertTriangle} size="xs" />
                    <span>خارج از محدودیت</span>
                  </span>
                )}
              </div>

              <h2 className="mt-2 text-base font-bold text-[#1C201E] group-hover:text-[#146C70] transition-colors">
                {recipe.nameFa}
              </h2>
              <p className="mt-1 text-xs text-[#545B56] line-clamp-2 leading-5">
                {recipe.descriptionFa}
              </p>

              <div className="mt-auto pt-3 flex items-center justify-between text-xs text-[#545B56] tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <AppIcon icon={Clock} size="xs" className="text-[#8A8E88]" />
                  {formatMinutesFa(totalMinutes)}
                </span>
                <span className="font-semibold text-[#1C201E]">
                  {formatToman(cost)}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
