"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  Clock,
  Minus,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { MealIllustration } from "@/components/ui/MealIllustration";
import { RecipePickerModal } from "@/components/RecipePickerModal";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { RECIPE_MAP } from "@/data/recipes";
import {
  calculatePlannedMealCost,
  type WeeklyBudgetSummary,
} from "@/lib/budget";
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
  } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmRegen, setConfirmRegen] = useState(false);
  const [diagnosticsDismissed, setDiagnosticsDismissed] = useState(false);

  const selectedDayPlan = weeklyPlan[selectedDay] ?? {};
  const visibleSlots = MEAL_SLOT_ORDER.filter(
    (slot) =>
      household.preferredSlots.includes(slot) ||
      Boolean(selectedDayPlan[slot]?.recipeId)
  );

  const totalPlannedInWeek = budgetSummary.plannedMealsCount;
  const clampedPercent = Math.min(
    100,
    Math.max(0, budgetSummary.utilizationPercent)
  );

  const showDiagnostics =
    !diagnosticsDismissed &&
    diagnostics &&
    (diagnostics.warningsFa.length > 0 ||
      diagnostics.substitutionsFa.length > 0);

  return (
    <div className="space-y-6">
      {/* Editorial Header + Native Budget Ledger */}
      <header className="space-y-3 pb-4 border-b border-[#e4ddd0]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1f1b18]">
              سفرهٔ این هفته
            </h1>
            <p className="text-xs sm:text-sm text-[#5c534a] mt-0.5">
              تنظیم‌شده برای {toPersianDigits(household.membersCount)} نفر سر سفره
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {confirmRegen ? (
              <div className="flex items-center gap-1.5 bg-[#fffdf9] border border-[#e4ddd0] rounded-xl px-2.5 py-1">
                <span className="text-xs text-[#5c534a]">جایگزین شود؟</span>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setDiagnosticsDismissed(false);
                    onRegeneratePlan();
                    setConfirmRegen(false);
                  }}
                >
                  بله
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmRegen(false)}
                >
                  خیر
                </Button>
              </div>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  if (totalPlannedInWeek === 0) {
                    setDiagnosticsDismissed(false);
                    onRegeneratePlan();
                  } else {
                    setConfirmRegen(true);
                  }
                }}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#3e6347]" />
                <span>چیدمان هوشمند</span>
              </Button>
            )}

            {totalPlannedInWeek > 0 && !confirmRegen && (
              <>
                {confirmClear ? (
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        onClearWeek();
                        setConfirmClear(false);
                      }}
                    >
                      پاک شود
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmClear(false)}
                    >
                      انصراف
                    </Button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="text-xs text-[#8c8276] hover:text-[#9e3b33] px-2 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    پاک‌کردن هفته
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Integrated Single-Line Budget Ledger */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
            <span className="text-[#5c534a]">
              برآورد خرید:{" "}
              <strong className="text-[#1f1b18] font-bold">
                {formatToman(budgetSummary.estimatedCostToman)}
              </strong>{" "}
              <span className="text-[#8c8276]">
                از {formatToman(budgetSummary.weeklyBudgetToman)}
              </span>
            </span>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="ویرایش بودجه هفتگی"
              className="inline-flex items-center gap-1 text-xs text-[#3e6347] hover:underline cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              <span>ویرایش بودجه</span>
            </button>

            <span
              className={`text-xs font-semibold ${
                budgetSummary.isOverBudget
                  ? "text-[#b86b35]"
                  : "text-[#3e6347]"
              }`}
            >
              {budgetSummary.isOverBudget
                ? `مازاد: ${formatToman(Math.abs(budgetSummary.remainingToman))}`
                : `مانده: ${formatToman(budgetSummary.remainingToman)}`}
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:w-52 shrink-0">
            <div className="flex-1 h-1.5 rounded-full bg-[#e4ddd0] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  budgetSummary.isOverBudget ? "bg-[#b86b35]" : "bg-[#3e6347]"
                }`}
                style={{ width: `${clampedPercent}%` }}
              />
            </div>
            <span className="text-xs text-[#5c534a] whitespace-nowrap">
              {toPersianDigits(budgetSummary.utilizationPercent)}٪
            </span>
          </div>
        </div>
      </header>

      {/* Actionable Diagnostics Banner */}
      {showDiagnostics && (
        <div className="rounded-2xl border border-[#ebd2bd] bg-[#f7ece2] px-4 py-3 text-xs sm:text-sm text-[#7c451e] flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#b86b35]" />
            <div className="space-y-1">
              {diagnostics.warningsFa.map((w, i) => (
                <p key={i} className="font-medium">
                  {w}
                </p>
              ))}
              {diagnostics.substitutionsFa.map((s, i) => (
                <p key={i} className="text-xs opacity-90">
                  {s}
                </p>
              ))}
              <button
                type="button"
                onClick={onOpenSettings}
                className="text-xs font-semibold text-[#b86b35] underline mt-1 inline-block cursor-pointer"
              >
                تنظیم مجدد بودجه یا محدودیت‌ها
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDiagnosticsDismissed(true)}
            aria-label="بستن پیام"
            className="p-1 rounded-lg text-[#b86b35] hover:bg-[#ebd2bd]/40 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {totalPlannedInWeek === 0 ? (
        /* Single Warm Empty State */
        <div className="bg-[#fffdf9] border border-[#e4ddd0] rounded-2xl p-8 sm:p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#f3ede3] mx-auto mb-4 flex items-center justify-center">
            <UtensilsCrossed className="w-7 h-7 text-[#3e6347]" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[#1f1b18]">
            سفرهٔ این هفته هنوز چیده نشده است
          </h2>
          <p className="text-xs sm:text-sm text-[#5c534a] mt-1.5 mb-6 max-w-md mx-auto leading-relaxed">
            می‌توانید با یک کلیک برنامه هفته را متناسب با بودجه و ذائقه خانواده‌تان بچینید، یا غذاها را خودتان انتخاب کنید.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setDiagnosticsDismissed(false);
                onRegeneratePlan();
              }}
            >
              <Sparkles className="w-4 h-4" />
              <span>چیدمان هوشمند سفره</span>
            </Button>
            <Button variant="secondary" size="md" onClick={onGoToRecipes}>
              مرور دستور غذاها
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Mobile / Tablet Horizontal Day Ribbon */}
          <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1">
            {WEEKDAY_ORDER.map((day) => {
              const isSelected = day === selectedDay;
              const dayPlan = weeklyPlan[day] ?? {};
              const count = MEAL_SLOT_ORDER.filter((s) =>
                Boolean(dayPlan[s]?.recipeId)
              ).length;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  aria-pressed={isSelected}
                  className={`min-w-[82px] px-3 py-2 rounded-xl border text-center shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#3e6347] border-[#3e6347] text-[#fffdf9]"
                      : "bg-[#fffdf9] border-[#e4ddd0] text-[#5c534a] hover:bg-[#f3ede3]"
                  }`}
                >
                  <span className="text-xs font-semibold block">
                    {WEEKDAY_LABELS_FA[day]}
                  </span>
                  <span
                    className={`text-[10px] mt-0.5 block ${
                      isSelected ? "text-[#e8f0e8]" : "text-[#8c8276]"
                    }`}
                  >
                    {toPersianDigits(count)} وعده
                  </span>
                </button>
              );
            })}
          </div>

          {/* Editorial Two-Column Spread on Desktop */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Primary Column: Active Day's Sofreh (Single Cohesive Sheet with Hairlines) */}
            <section
              aria-label={`برنامه ${WEEKDAY_LABELS_FA[selectedDay]}`}
              className="lg:col-span-8 bg-[#fffdf9] border border-[#e4ddd0] rounded-2xl overflow-hidden"
            >
              <div className="px-5 py-4 bg-[#f3ede3]/55 border-b border-[#e4ddd0] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base sm:text-lg font-bold text-[#1f1b18]">
                    {WEEKDAY_LABELS_FA[selectedDay]}
                  </h2>
                  {household.cookingDays.includes(selectedDay) ? (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#e8f0e8] text-[#315039]">
                      روز پخت
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#f7ece2] text-[#b86b35]">
                      غذای آماده / سبک
                    </span>
                  )}
                </div>
                <span className="text-xs text-[#5c534a]">
                  {toPersianDigits(
                    visibleSlots.filter((s) => Boolean(selectedDayPlan[s]))
                      .length
                  )}{" "}
                  وعده ثبت‌شده
                </span>
              </div>

              <div className="divide-y divide-[#e4ddd0]">
                {visibleSlots.map((slot) => {
                  const planned = selectedDayPlan[slot];
                  const recipe = planned
                    ? RECIPE_MAP.get(planned.recipeId)
                    : undefined;

                  if (!planned || !recipe) {
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() =>
                          setPickerTarget({ day: selectedDay, slot })
                        }
                        className="w-full flex items-center justify-between px-5 py-4 hover:bg-[#faf7f2] text-right transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5">
                          <span className="w-12 h-12 rounded-xl bg-[#f3ede3] flex items-center justify-center text-[#5c534a]">
                            <Plus className="w-4 h-4" />
                          </span>
                          <div>
                            <span className="text-xs font-semibold text-[#3e6347] block">
                              {MEAL_SLOT_LABELS_FA[slot]}
                            </span>
                            <span className="text-xs text-[#8c8276]">
                              افزودن غذا به این وعده
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  }

                  const servings =
                    planned.servingsOverride ?? household.membersCount;
                  const mealCost = calculatePlannedMealCost(
                    planned,
                    household,
                    RECIPE_MAP,
                    INGREDIENT_CATALOG_MAP,
                    customPricesToman
                  );

                  return (
                    <div
                      key={slot}
                      className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-[#faf7f2]/60 transition-colors"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <button
                          type="button"
                          onClick={() => onOpenRecipeDetail(recipe)}
                          className="shrink-0 cursor-pointer"
                        >
                          <MealIllustration
                            src={recipe.image}
                            fallbackKey={recipe.illustrationKey}
                            alt={recipe.nameFa}
                            size="lg"
                          />
                        </button>

                        <div className="min-w-0">
                          <span className="text-[11px] font-semibold text-[#3e6347]">
                            {MEAL_SLOT_LABELS_FA[slot]}
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenRecipeDetail(recipe)}
                            className="block text-right text-sm sm:text-base font-bold text-[#1f1b18] hover:text-[#3e6347] transition-colors truncate cursor-pointer"
                          >
                            {recipe.nameFa}
                          </button>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5c534a] mt-1">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#8c8276]" />
                              {formatMinutesFa(
                                recipe.prepTimeMinutes + recipe.cookTimeMinutes
                              )}
                            </span>
                            <span className="font-semibold text-[#1f1b18]">
                              {formatToman(mealCost)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#e4ddd0] shrink-0">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateServings(
                                selectedDay,
                                slot,
                                Math.max(1, servings - 1)
                              )
                            }
                            aria-label="کاهش نفرات وعده"
                            className="w-7 h-7 rounded-lg border border-[#e4ddd0] bg-[#faf7f2] flex items-center justify-center hover:bg-[#f3ede3] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-medium px-1.5 text-[#5c534a]">
                            {toPersianDigits(servings)} نفر
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateServings(
                                selectedDay,
                                slot,
                                Math.min(20, servings + 1)
                              )
                            }
                            aria-label="افزایش نفرات وعده"
                            className="w-7 h-7 rounded-lg border border-[#e4ddd0] bg-[#faf7f2] flex items-center justify-center hover:bg-[#f3ede3] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              setPickerTarget({ day: selectedDay, slot })
                            }
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                            <span>تعویض</span>
                          </Button>
                          <button
                            type="button"
                            onClick={() =>
                              onRemoveMeal(selectedDay, slot, planned)
                            }
                            aria-label={`حذف ${recipe.nameFa}`}
                            className="h-8 w-8 rounded-lg text-[#8c8276] hover:text-[#9e3b33] hover:bg-[#fbeceb] flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Secondary Column (Desktop): Scannable 7-Day Week Rhythm */}
            <aside
              aria-label="نمای کلی هفته"
              className="hidden lg:block lg:col-span-4 bg-[#fffdf9] border border-[#e4ddd0] rounded-2xl overflow-hidden"
            >
              <div className="px-4 py-3.5 bg-[#f3ede3]/55 border-b border-[#e4ddd0]">
                <h2 className="text-sm font-bold text-[#1f1b18]">
                  نمای کلی هفته
                </h2>
              </div>

              <div className="divide-y divide-[#e4ddd0]">
                {WEEKDAY_ORDER.map((day) => {
                  const isSelected = day === selectedDay;
                  const dayPlan = weeklyPlan[day] ?? {};
                  const dayMeals = MEAL_SLOT_ORDER.map((s) => {
                    const p = dayPlan[s];
                    return p ? RECIPE_MAP.get(p.recipeId) : undefined;
                  }).filter((r): r is Recipe => Boolean(r));

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      aria-pressed={isSelected}
                      aria-label={`نمایش برنامه ${WEEKDAY_LABELS_FA[day]}`}
                      className={`w-full px-4 py-3 text-right transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#e8f0e8]/65"
                          : "hover:bg-[#faf7f2]"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-xs font-bold ${
                            isSelected ? "text-[#315039]" : "text-[#1f1b18]"
                          }`}
                        >
                          {WEEKDAY_LABELS_FA[day]}
                        </span>
                        <span className="text-[11px] text-[#8c8276]">
                          {toPersianDigits(dayMeals.length)} وعده
                        </span>
                      </div>
                      {dayMeals.length === 0 ? (
                        <p className="text-[11px] text-[#8c8276]">
                          برنامه‌ای ثبت نشده
                        </p>
                      ) : (
                        <p className="text-xs text-[#5c534a] truncate">
                          {dayMeals.map((m) => m.nameFa).join(" · ")}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </aside>
          </div>
        </>
      )}

      {pickerTarget && (
        <RecipePickerModal
          open={Boolean(pickerTarget)}
          onClose={() => setPickerTarget(null)}
          day={pickerTarget.day}
          slot={pickerTarget.slot}
          currentRecipeId={
            weeklyPlan[pickerTarget.day]?.[pickerTarget.slot]?.recipeId
          }
          household={household}
          customPricesToman={customPricesToman}
          onSelectRecipe={(recipeId) => {
            const existingServings =
              weeklyPlan[pickerTarget.day]?.[pickerTarget.slot]
                ?.servingsOverride;
            onAssignMeal(
              pickerTarget.day,
              pickerTarget.slot,
              recipeId,
              existingServings
            );
          }}
        />
      )}
    </div>
  );
}
