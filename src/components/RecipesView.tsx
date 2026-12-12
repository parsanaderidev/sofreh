"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Clock, Search, X } from "lucide-react";
import { AppIcon } from "@/components/ui/AppIcon";
import { Badge } from "@/components/ui/Badge";
import { MealIllustration } from "@/components/ui/MealIllustration";
import {
  CornerOrnaments,
  GirihBackdrop,
  ShamsehDivider,
} from "@/components/ui/PersianOrnaments";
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
      if (
        q &&
        !r.nameFa.toLowerCase().includes(q) &&
        !r.descriptionFa.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (
        onlyCompatible &&
        !isRecipeAllowedForHousehold(r, household, INGREDIENT_CATALOG_MAP)
      ) {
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
      allowed: isRecipeAllowedForHousehold(
        r,
        household,
        INGREDIENT_CATALOG_MAP
      ),
    }));

    if (sortMode === "cheapest") {
      list.sort((a, b) => a.cost - b.cost);
    } else if (sortMode === "fastest") {
      list.sort((a, b) => a.totalMinutes - b.totalMinutes);
    }

    return list;
  }, [query, category, sortMode, onlyCompatible, household, customPricesToman]);

  const showSpotlight =
    category === "all" &&
    !query.trim() &&
    sortMode === "default" &&
    recipesWithMeta.length > 1;

  const spotlight = showSpotlight ? recipesWithMeta[0] : null;
  const gridItems = showSpotlight ? recipesWithMeta.slice(1) : recipesWithMeta;

  return (
    <div className="space-y-8">
      {/* Section 1: Cookbook Editorial Header Band */}
      <section className="relative overflow-hidden rounded-[16px] bg-[#F2ECE1] border border-[#E5DDD0] p-5 sm:p-7 space-y-5">
        <GirihBackdrop />
        <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#B85A3A]">
              <span className="w-1.5 h-1.5 rotate-45 bg-[#B85A3A]" />
              <span>مجموعهٔ غذاهای خانگی</span>
            </span>
            <h1 className="mt-1 text-2xl sm:text-[28px] font-bold text-[#1C201E] tracking-tight">
              کتابچهٔ دستور غذاها
            </h1>
            <p className="mt-1 text-[13px] text-[#545B56]">
              {toPersianDigits(recipesWithMeta.length)} غذای منتخب با برآورد هزینه برای{" "}
              <strong className="text-[#1C201E] tabular-nums">
                {toPersianDigits(household.membersCount)} نفر
              </strong>
            </p>
          </div>
        </div>

        {/* Search, Sort & Filter Controls */}
        <div className="relative space-y-3">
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
                className="w-full h-10 ps-9 pe-8 rounded-[10px] bg-[#FFFDF9] border border-[#E5DDD0] text-[13px] text-[#1C201E] placeholder:text-[#8A8E88] focus:outline-none focus:border-[#146C70]"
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
                    ? "bg-[#146C70] border-[#146C70] text-[#FFFDF9]"
                    : "bg-[#FFFDF9] border-[#E5DDD0] text-[#545B56] hover:border-[#146C70]/50"
                }`}
              >
                سازگار با خانواده
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#146C70] text-[#FFFDF9]"
                      : "bg-[#FFFDF9]/85 border border-[#E5DDD0] text-[#545B56] hover:text-[#1C201E]"
                  }`}
                >
                  {cat === "all" ? "همه" : RECIPE_CATEGORY_LABELS_FA[cat]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 2: Signature Dish Spotlight */}
      {spotlight && (
        <section aria-label="پیشنهاد ویژه کتابچه">
          <button
            type="button"
            onClick={() => onSelectRecipe(spotlight.recipe)}
            className="group w-full text-start relative rounded-[16px] bg-[#FFFDF9] border border-[#E5DDD0] sofreh-paper-shadow p-5 sm:p-7 flex flex-col sm:flex-row items-center gap-6 hover:border-[#146C70]/50 transition-colors cursor-pointer"
          >
            <CornerOrnaments />
            <div className="shrink-0 py-1">
              <MealIllustration
                src={spotlight.recipe.image}
                fallbackKey={spotlight.recipe.illustrationKey}
                alt={spotlight.recipe.nameFa}
                size="hero"
                className="group-hover:scale-[1.03] transition-transform duration-200"
              />
            </div>
            <div className="flex-1 space-y-2.5 text-center sm:text-start">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <Badge variant="warning">انتخاب ویژهٔ سفره</Badge>
                <Badge variant="neutral">
                  {RECIPE_CATEGORY_LABELS_FA[spotlight.recipe.category]}
                </Badge>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1C201E] group-hover:text-[#146C70] transition-colors">
                {spotlight.recipe.nameFa}
              </h2>
              <p className="text-[13px] text-[#545B56] leading-6 max-w-xl">
                {spotlight.recipe.descriptionFa}
              </p>
              <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[#545B56] tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <AppIcon icon={Clock} size="xs" className="text-[#8A8E88]" />
                  {formatMinutesFa(spotlight.totalMinutes)}
                </span>
                <span className="font-bold text-[#146C70]">
                  برآورد: {formatToman(spotlight.cost)}
                </span>
              </div>
            </div>
          </button>
        </section>
      )}

      {/* Section 3: Recipe Grid */}
      {gridItems.length === 0 ? (
        <div className="py-14 text-center rounded-[14px] bg-[#FFFDF9] border border-[#E5DDD0]">
          <p className="text-sm font-medium text-[#545B56]">
            غذایی با این فیلتر پیدا نشد.
          </p>
        </div>
      ) : (
        <section className="space-y-5">
          <ShamsehDivider label="فهرست دستورها" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {gridItems.map(({ recipe, cost, totalMinutes, allowed }) => (
              <button
                key={recipe.id}
                type="button"
                onClick={() => onSelectRecipe(recipe)}
                className="group text-start flex flex-col rounded-[14px] bg-[#FFFDF9] border border-[#E5DDD0] p-5 hover:border-[#146C70]/55 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-center py-2">
                  <MealIllustration
                    src={recipe.image}
                    fallbackKey={recipe.illustrationKey}
                    alt={recipe.nameFa}
                    size="card"
                    className="group-hover:scale-[1.04] transition-transform duration-200"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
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

                <h2 className="mt-2.5 text-base font-bold text-[#1C201E] group-hover:text-[#146C70] transition-colors">
                  {recipe.nameFa}
                </h2>
                <p className="mt-1 text-xs text-[#545B56] line-clamp-2 leading-5">
                  {recipe.descriptionFa}
                </p>

                <div className="mt-auto pt-3.5 border-t border-[#E5DDD0]/70 flex items-center justify-between text-xs text-[#545B56] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <AppIcon
                      icon={Clock}
                      size="xs"
                      className="text-[#8A8E88]"
                    />
                    {formatMinutesFa(totalMinutes)}
                  </span>
                  <span className="font-bold text-[#1C201E]">
                    {formatToman(cost)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
