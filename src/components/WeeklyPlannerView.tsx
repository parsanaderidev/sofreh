"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  Clock,
  Minus,
  Plus,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MealIllustration } from "@/components/ui/MealIllustration";
import { RecipePickerModal } from "@/components/RecipePickerModal";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { RECIPE_MAP } from "@/data/recipes";
import { calculatePlannedMealCost } from "@/lib/budget";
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
  WEEKDAY_SHORT_FA,
} from "@/lib/types";

interface WeeklyPlannerViewProps {
  weeklyPlan: WeeklyPlan;
  household: HouseholdSettings;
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

  const totalPlannedInWeek = WEEKDAY_ORDER.reduce((acc, day) => {
    const d = weeklyPlan[day];
    if (!d) return acc;
    return (
      acc +
      MEAL_SLOT_ORDER.filter((slot) => Boolean(d[slot]?.recipeId)).length
    );
  }, 0);

  const showDiagnostics =
    !diagnosticsDismissed &&
    diagnostics &&
    (diagnostics.warningsFa.length > 0 ||
      diagnostics.substitutionsFa.length > 0);

  return (
    <div className="space-y-5">
      {/* Actionable Diagnostics Banner */}
      {showDiagnostics && (
        <div className="rounded-2xl border border-[#fde68a] bg-[#fef6e7] px-4 py-3 text-xs sm:text-sm text-[#92400e] flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#b45309]" />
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
                className="text-xs font-semibold text-[#b45309] underline mt-1 inline-block cursor-pointer"
              >
                ویرایش تنظیمات یا بودجه
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDiagnosticsDismissed(true)}
            aria-label="بستن پیام"
            className="p-1 rounded-lg text-[#b45309] hover:bg-[#fde68a]/40 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 7-Day Week Selector Strip (Click day to switch day — no accidental modal popup) */}
      <Card padding="md">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
          <h1 className="text-base font-bold text-[#1c1d1b]">برنامه هفته</h1>
          <div className="flex items-center gap-3">
            {confirmRegen ? (
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-[#62645c]">
                  جایگزین شود؟
                </span>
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
              <button
                type="button"
                onClick={() => {
                  if (totalPlannedInWeek === 0) {
                    setDiagnosticsDismissed(false);
                    onRegeneratePlan();
                  } else {
                    setConfirmRegen(true);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5b8c2c] hover:text-[#456b20] transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>چیدمان پیشنهادی جدید</span>
              </button>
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
                    className="text-xs text-[#84867e] hover:text-[#1c1d1b] transition-colors cursor-pointer"
                  >
                    پاک‌کردن همه
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {WEEKDAY_ORDER.map((day) => {
            const isSelected = day === selectedDay;
            const dayPlan = weeklyPlan[day] ?? {};
            const daySlots = MEAL_SLOT_ORDER.filter(
              (s) =>
                household.preferredSlots.includes(s) ||
                Boolean(dayPlan[s]?.recipeId)
            );

            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                aria-pressed={isSelected}
                aria-label={`نمایش برنامه ${WEEKDAY_LABELS_FA[day]}`}
                className={`rounded-xl p-1 sm:p-2 border flex flex-col items-center transition-colors cursor-pointer ${
                  isSelected
                    ? "border-[#6da338] bg-[#f1f7eb]/70"
                    : "border-transparent bg-[#fafaf8] hover:bg-[#f3f3ef]"
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[11px] sm:text-xs font-semibold mb-1.5 ${
                    isSelected ? "bg-[#6da338] text-white" : "text-[#62645c]"
                  }`}
                >
                  <span className="sm:hidden">{WEEKDAY_SHORT_FA[day]}</span>
                  <span className="hidden sm:inline">
                    {WEEKDAY_LABELS_FA[day]}
                  </span>
                </span>

                <div className="w-full flex flex-col gap-1">
                  {daySlots.map((slot) => {
                    const planned = dayPlan[slot];
                    const recipe = planned
                      ? RECIPE_MAP.get(planned.recipeId)
                      : undefined;
                    return (
                      <div
                        key={slot}
                        className={`w-full h-9 sm:h-11 rounded-lg flex items-center justify-center ${
                          recipe
                            ? "bg-white border border-[#ecebe6]"
                            : "bg-[#f3f3ef]/70 text-[#b0b2aa]"
                        }`}
                      >
                        {recipe ? (
                          <MealIllustration
                            src={recipe.image}
                            fallbackKey={recipe.illustrationKey}
                            alt={recipe.nameFa}
                            size="sm"
                            className="bg-transparent"
                          />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-50" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Selected Day Meal List or Single Composed Empty State */}
      {totalPlannedInWeek === 0 ? (
        <Card padding="lg" className="text-center py-10">
          <div className="w-16 h-16 rounded-2xl bg-[#f7f7f5] mx-auto mb-3 flex items-center justify-center">
            <UtensilsCrossed className="w-7 h-7 text-[#6da338]" />
          </div>
          <h2 className="text-base font-bold text-[#1c1d1b]">
            برنامه این هفته هنوز خالی است
          </h2>
          <p className="text-xs sm:text-sm text-[#62645c] mt-1 mb-5 max-w-md mx-auto">
            می‌توانید با یک کلیک چیدمان پیشنهادی متناسب با بودجه و تنظیمات خودتان بسازید، یا غذاها را دستی انتخاب کنید.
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
              <span>چیدمان پیشنهادی هوشمند</span>
            </Button>
            <Button variant="secondary" size="md" onClick={onGoToRecipes}>
              انتخاب از دستور غذاها
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm sm:text-base font-bold text-[#1c1d1b]">
              {WEEKDAY_LABELS_FA[selectedDay]}
            </h2>
            <span className="text-xs text-[#84867e]">
              تنظیم‌شده برای {toPersianDigits(household.membersCount)} نفر
            </span>
          </div>

          <div className="space-y-2.5">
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
                    onClick={() => setPickerTarget({ day: selectedDay, slot })}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-2xl border border-[#ecebe6] bg-white/75 hover:bg-white text-right transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-11 h-11 rounded-xl bg-[#f3f3ef] flex items-center justify-center text-[#62645c]">
                        <Plus className="w-4 h-4" />
                      </span>
                      <div>
                        <span className="text-xs font-semibold text-[#5b8c2c] block">
                          {MEAL_SLOT_LABELS_FA[slot]}
                        </span>
                        <span className="text-xs text-[#62645c]">
                          افزودن غذا به این وعده
                        </span>
                      </div>
                    </div>
                  </button>
                );
              }

              const servings = planned.servingsOverride ?? household.membersCount;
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
                  className="bg-white border border-[#ecebe6] rounded-2xl p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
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
                      <span className="text-[11px] font-semibold text-[#5b8c2c]">
                        {MEAL_SLOT_LABELS_FA[slot]}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenRecipeDetail(recipe)}
                        className="block text-right text-sm sm:text-base font-bold text-[#1c1d1b] hover:text-[#5b8c2c] transition-colors truncate cursor-pointer"
                      >
                        {recipe.nameFa}
                      </button>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#62645c] mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#84867e]" />
                          {formatMinutesFa(
                            recipe.prepTimeMinutes + recipe.cookTimeMinutes
                          )}
                        </span>
                        <span className="font-semibold text-[#1c1d1b]">
                          {formatToman(mealCost)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Controls (accessible on both mobile and desktop) */}
                  <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#ecebe6] shrink-0">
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
                        className="w-7 h-7 rounded-lg border border-[#ecebe6] bg-[#fafaf8] flex items-center justify-center hover:bg-[#f3f3ef] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-medium px-1.5 text-[#62645c]">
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
                        className="w-7 h-7 rounded-lg border border-[#ecebe6] bg-[#fafaf8] flex items-center justify-center hover:bg-[#f3f3ef] cursor-pointer"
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
                        onClick={() => onRemoveMeal(selectedDay, slot, planned)}
                        aria-label={`حذف ${recipe.nameFa}`}
                        className="h-8 w-8 rounded-lg text-[#84867e] hover:text-[#b91c1c] hover:bg-[#fef2f2] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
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
