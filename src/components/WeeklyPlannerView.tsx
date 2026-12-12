"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Clock,
  Minus,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { BudgetSummaryBar } from "@/components/BudgetSummaryBar";
import { RecipePickerModal } from "@/components/RecipePickerModal";
import { AppIcon } from "@/components/ui/AppIcon";
import { Button } from "@/components/ui/Button";
import { MealIllustration } from "@/components/ui/MealIllustration";
import {
  CornerOrnaments,
  GirihBackdrop,
  ShamsehDivider,
} from "@/components/ui/PersianOrnaments";
import { MealSlotIcon } from "@/components/ui/SofrehIcons";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { RECIPE_MAP } from "@/data/recipes";
import type { WeeklyBudgetSummary } from "@/lib/budget";
import { calculateRecipeCost } from "@/lib/budget";
import { formatMinutesFa, formatToman, toPersianDigits } from "@/lib/format";
import type { RecommendationDiagnostics } from "@/lib/recommender";
import type {
  HouseholdSettings,
  MealSlot,
  PlannedMeal,
  Recipe,
  WeekdayId,
  WeeklyPlan,
} from "@/lib/types";
import {
  MEAL_SLOT_LABELS_FA,
  MEAL_SLOT_ORDER,
  WEEKDAY_LABELS_FA,
  WEEKDAY_ORDER,
} from "@/lib/types";

interface WeeklyPlannerViewProps {
  weeklyPlan: WeeklyPlan;
  household: HouseholdSettings;
  budgetSummary: WeeklyBudgetSummary;
  customPricesToman: Record<string, number>;
  diagnostics: RecommendationDiagnostics | null;
  onAssignMeal: (
    day: WeekdayId,
    slot: MealSlot,
    recipeId: string,
    servingsOverride?: number
  ) => void;
  onUpdateServings: (day: WeekdayId, slot: MealSlot, servings: number) => void;
  onRemoveMeal: (
    day: WeekdayId,
    slot: MealSlot,
    previousMeal: PlannedMeal
  ) => void;
  onClearWeek: () => void;
  onRegeneratePlan: () => void;
  onOpenSettings: () => void;
  onOpenRecipeDetail: (recipe: Recipe) => void;
  onGoToRecipes: () => void;
}

export function WeeklyPlannerView({
  weeklyPlan,
  household,
  budgetSummary,
  customPricesToman,
  diagnostics,
  onAssignMeal,
  onUpdateServings,
  onRemoveMeal,
  onClearWeek,
  onRegeneratePlan,
  onOpenSettings,
  onOpenRecipeDetail,
  onGoToRecipes,
}: WeeklyPlannerViewProps) {
  const [selectedDay, setSelectedDay] = useState<WeekdayId>("shanbeh");
  const [pickerTarget, setPickerTarget] = useState<{
    day: WeekdayId;
    slot: MealSlot;
    currentRecipeId?: string;
  } | null>(null);

  const visibleSlots = useMemo(() => {
    const enabled = household.preferredSlots?.length
      ? household.preferredSlots
      : (["breakfast", "lunch", "dinner"] as MealSlot[]);
    return MEAL_SLOT_ORDER.filter((slot) => enabled.includes(slot));
  }, [household.preferredSlots]);

  const activeDayPlan = useMemo(
    () => weeklyPlan[selectedDay] || {},
    [weeklyPlan, selectedDay]
  );

  const activeDayCost = useMemo(() => {
    let total = 0;
    for (const slot of MEAL_SLOT_ORDER) {
      const meal = activeDayPlan[slot];
      if (!meal) continue;
      const recipe = RECIPE_MAP.get(meal.recipeId);
      if (!recipe) continue;
      const servings = meal.servingsOverride ?? household.membersCount;
      total += calculateRecipeCost(
        recipe,
        servings,
        INGREDIENT_CATALOG_MAP,
        customPricesToman
      );
    }
    return total;
  }, [activeDayPlan, household.membersCount, customPricesToman]);

  return (
    <div className="space-y-8">
      {/* Section 1: Editorial Intro & Budget Band (Warm Sand + Subtle Girih Texture) */}
      <section className="relative overflow-hidden rounded-[16px] bg-[#F2ECE1] border border-[#E5DDD0] p-5 sm:p-7">
        <GirihBackdrop />
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#B85A3A]">
                <span className="w-1.5 h-1.5 rotate-45 bg-[#B85A3A]" />
                <span>برنامه‌ریزی هفتگی خانواده</span>
              </span>
              <h1 className="mt-1.5 text-2xl sm:text-[28px] font-bold text-[#1C201E] tracking-tight">
                سفرهٔ این هفته
              </h1>
              <p className="mt-1.5 text-[13px] text-[#545B56] leading-6 max-w-lg">
                برنامهٔ وعده‌های خانگی برای{" "}
                <strong className="text-[#1C201E] tabular-nums">
                  {toPersianDigits(household.membersCount)} نفر
                </strong>{" "}
                — متناسب با ذائقه، زمان آشپزی و بودجهٔ هفتگی شما.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button variant="primary" size="md" onClick={onRegeneratePlan}>
                <AppIcon icon={Sparkles} size="sm" />
                <span>چیدمان هوشمند هفته</span>
              </Button>
              <Button variant="secondary" size="md" onClick={onGoToRecipes}>
                <AppIcon icon={BookOpen} size="sm" />
                <span>کتابچه غذاها</span>
              </Button>
              {budgetSummary.plannedMealsCount > 0 && (
                <Button variant="ghost" size="md" onClick={onClearWeek}>
                  پاک‌کردن هفته
                </Button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <BudgetSummaryBar
              budgetSummary={budgetSummary}
              onEditBudget={onOpenSettings}
            />
          </div>
        </div>
      </section>

      {/* Diagnostics / Constraint Notice */}
      {diagnostics && diagnostics.warningsFa.length > 0 && (
        <div className="flex items-start justify-between gap-3 px-4 py-3 rounded-[10px] bg-[#F7ECE7] border border-[#E8C8BC] text-xs text-[#9E3B33]">
          <div className="flex items-start gap-2.5">
            <AppIcon
              icon={AlertCircle}
              size="sm"
              className="mt-0.5 text-[#B85A3A]"
            />
            <div className="space-y-1">
              {diagnostics.warningsFa.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="shrink-0 font-semibold text-[#B85A3A] hover:underline cursor-pointer"
          >
            تنظیمات
          </button>
        </div>
      )}

      {/* Section 2: 7-Day Tactile Tile Strip */}
      <section aria-label="انتخاب روز هفته">
        <div
          role="tablist"
          aria-label="روزهای هفته"
          className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {WEEKDAY_ORDER.map((day) => {
            const isSelected = day === selectedDay;
            const dayMeals = weeklyPlan[day] || {};
            const count = MEAL_SLOT_ORDER.filter((s) =>
              Boolean(dayMeals[s])
            ).length;
            return (
              <button
                key={day}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedDay(day)}
                className={`flex-1 min-w-[82px] flex flex-col items-center justify-center gap-1.5 py-3 px-3 rounded-[12px] border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#146C70] border-[#146C70] text-[#FFFDF9] ring-1 ring-inset ring-[#FFFDF9]/25"
                    : "bg-[#FFFDF9] border-[#E5DDD0] text-[#545B56] hover:border-[#146C70]/45 hover:text-[#1C201E]"
                }`}
              >
                <span className="text-[13px] font-bold">
                  {WEEKDAY_LABELS_FA[day]}
                </span>
                <span className="flex items-center gap-1 h-2" aria-hidden="true">
                  {count === 0 ? (
                    <span
                      className={`w-1.5 h-1.5 rotate-45 ${
                        isSelected ? "bg-[#FFFDF9]/40" : "bg-[#D4C9B6]"
                      }`}
                    />
                  ) : (
                    Array.from({ length: Math.min(4, count) }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`w-1.5 h-1.5 rotate-45 ${
                          isSelected ? "bg-[#FFFDF9]" : "bg-[#146C70]"
                        }`}
                      />
                    ))
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Active Day Manuscript Sheet («سفرهٔ روز») */}
      <section
        aria-label={`وعده‌های ${WEEKDAY_LABELS_FA[selectedDay]}`}
        className="relative rounded-[16px] bg-[#FFFDF9] border border-[#E5DDD0] sofreh-paper-shadow p-5 sm:p-7"
      >
        <CornerOrnaments />

        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 pt-1 px-1">
          <div>
            <span className="text-[11px] font-semibold text-[#146C70]">
              منوی روزانه
            </span>
            <h2 className="text-xl font-bold text-[#1C201E]">
              سفرهٔ {WEEKDAY_LABELS_FA[selectedDay]}
            </h2>
          </div>
          <span className="text-xs font-medium text-[#545B56] tabular-nums bg-[#F2ECE1]/70 px-3 py-1.5 rounded-[8px]">
            برآورد روز:{" "}
            <strong className="text-[#1C201E] font-bold">
              {formatToman(activeDayCost)}
            </strong>
          </span>
        </div>

        <ShamsehDivider className="mb-2" />

        <div className="divide-y divide-[#E5DDD0]">
          {visibleSlots.map((slot) => {
            const planned = activeDayPlan[slot];
            const recipe = planned ? RECIPE_MAP.get(planned.recipeId) : undefined;
            const servings =
              planned?.servingsOverride ?? household.membersCount;
            const mealCost = recipe
              ? calculateRecipeCost(
                  recipe,
                  servings,
                  INGREDIENT_CATALOG_MAP,
                  customPricesToman
                )
              : 0;

            return (
              <div key={slot} className="py-5 last:pb-2">
                {recipe && planned ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenRecipeDetail(recipe)}
                        className="shrink-0 cursor-pointer hover:scale-[1.04] transition-transform"
                        aria-label={`مشاهده دستور ${recipe.nameFa}`}
                      >
                        <MealIllustration
                          src={recipe.image}
                          fallbackKey={recipe.illustrationKey}
                          alt={recipe.nameFa}
                          size="lg"
                        />
                      </button>

                      <div className="min-w-0 space-y-1">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#B85A3A]">
                          <MealSlotIcon slot={slot} size={14} />
                          <span>{MEAL_SLOT_LABELS_FA[slot]}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenRecipeDetail(recipe)}
                          className="block text-start text-base sm:text-[17px] font-bold text-[#1C201E] hover:text-[#146C70] transition-colors truncate cursor-pointer"
                        >
                          {recipe.nameFa}
                        </button>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#545B56] tabular-nums">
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
                          <span className="text-[#D4C9B6]" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-semibold text-[#1C201E]">
                            {formatToman(mealCost)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5">
                      <div className="inline-flex items-center gap-1.5 bg-[#F2ECE1]/80 border border-[#E5DDD0]/80 rounded-[8px] px-2 py-1">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateServings(
                              selectedDay,
                              slot,
                              Math.max(1, servings - 1)
                            )
                          }
                          aria-label="کاهش تعداد نفرات"
                          className="w-6 h-6 rounded-[6px] flex items-center justify-center text-[#545B56] hover:bg-[#FFFDF9] hover:text-[#1C201E] transition-colors cursor-pointer"
                        >
                          <AppIcon icon={Minus} size="xs" />
                        </button>
                        <span className="text-xs font-semibold text-[#1C201E] min-w-[44px] text-center tabular-nums">
                          {toPersianDigits(servings)} نفر
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateServings(
                              selectedDay,
                              slot,
                              Math.min(12, servings + 1)
                            )
                          }
                          aria-label="افزایش تعداد نفرات"
                          className="w-6 h-6 rounded-[6px] flex items-center justify-center text-[#545B56] hover:bg-[#FFFDF9] hover:text-[#1C201E] transition-colors cursor-pointer"
                        >
                          <AppIcon icon={Plus} size="xs" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            setPickerTarget({
                              day: selectedDay,
                              slot,
                              currentRecipeId: recipe.id,
                            })
                          }
                        >
                          <AppIcon icon={RefreshCw} size="xs" />
                          <span>تعویض</span>
                        </Button>
                        <button
                          type="button"
                          onClick={() =>
                            onRemoveMeal(selectedDay, slot, planned)
                          }
                          aria-label={`حذف ${recipe.nameFa}`}
                          className="p-2 rounded-[8px] text-[#8A8E88] hover:text-[#B85A3A] hover:bg-[#F7ECE7] transition-colors cursor-pointer"
                        >
                          <AppIcon icon={Trash2} size="sm" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-4 py-1">
                    <div className="flex items-center gap-3 text-[#545B56]">
                      <span className="w-10 h-10 rounded-[10px] bg-[#F2ECE1]/75 border border-[#E5DDD0]/60 flex items-center justify-center text-[#8A8E88]">
                        <MealSlotIcon slot={slot} size={18} />
                      </span>
                      <div>
                        <span className="block text-xs font-bold text-[#1C201E]">
                          {MEAL_SLOT_LABELS_FA[slot]}
                        </span>
                        <span className="block text-xs text-[#8A8E88]">
                          وعده‌ای برای این نوبت انتخاب نشده
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setPickerTarget({ day: selectedDay, slot })
                      }
                    >
                      <AppIcon icon={Plus} size="xs" />
                      <span>انتخاب غذا</span>
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 4: Week-at-a-Glance */}
      <section aria-label="نمای کلی هفته" className="space-y-4 pt-2">
        <ShamsehDivider label="نگاه کلی به هفته" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {WEEKDAY_ORDER.map((day) => {
            const isSelected = day === selectedDay;
            const dayMeals = weeklyPlan[day] || {};
            const plannedItems = visibleSlots
              .map((slot) => {
                const m = dayMeals[slot];
                const r = m ? RECIPE_MAP.get(m.recipeId) : undefined;
                return r ? { slot, recipe: r } : null;
              })
              .filter(Boolean) as { slot: MealSlot; recipe: Recipe }[];

            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`text-start p-3.5 rounded-[12px] border transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#FFFDF9] border-[#146C70] ring-1 ring-[#146C70]/20"
                    : "bg-[#F2ECE1]/55 border-[#E5DDD0] hover:bg-[#FFFDF9]"
                }`}
              >
                <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-[#E5DDD0]/70">
                  <span
                    className={`text-xs font-bold ${
                      isSelected ? "text-[#146C70]" : "text-[#1C201E]"
                    }`}
                  >
                    {WEEKDAY_LABELS_FA[day]}
                  </span>
                  <span className="text-[11px] text-[#8A8E88] tabular-nums">
                    {toPersianDigits(plannedItems.length)} وعده
                  </span>
                </div>
                {plannedItems.length === 0 ? (
                  <p className="text-[11px] text-[#8A8E88]">بدون برنامه</p>
                ) : (
                  <ul className="space-y-1.5">
                    {plannedItems.map(({ slot, recipe }) => (
                      <li
                        key={slot}
                        className="flex items-center gap-2 text-xs text-[#545B56] truncate"
                      >
                        <MealIllustration
                          src={recipe.image}
                          fallbackKey={recipe.illustrationKey}
                          alt={recipe.nameFa}
                          size="sm"
                          className="!w-5 !h-5"
                        />
                        <span className="truncate text-[#1C201E] font-medium">
                          {recipe.nameFa}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {pickerTarget && (
        <RecipePickerModal
          open={Boolean(pickerTarget)}
          onClose={() => setPickerTarget(null)}
          day={pickerTarget.day}
          slot={pickerTarget.slot}
          currentRecipeId={pickerTarget.currentRecipeId}
          household={household}
          customPricesToman={customPricesToman}
          onSelectRecipe={(recipeId) => {
            onAssignMeal(pickerTarget.day, pickerTarget.slot, recipeId);
            setPickerTarget(null);
          }}
        />
      )}
    </div>
  );
}
