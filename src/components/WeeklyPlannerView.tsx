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
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { IngredientIcon } from "@/components/ui/IngredientIcon";
import { RecipePickerModal } from "@/components/RecipePickerModal";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { RECIPE_MAP } from "@/data/recipes";
import { calculatePlannedMealCost } from "@/lib/budget";
import { formatMinutesFa, formatToman, toPersianDigits } from "@/lib/format";
import type { RecommendationDiagnostics } from "@/lib/recommender";
import type {
  HouseholdSettings,
  MealSlot,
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
  onAssignMeal: (day: WeekdayId, slot: MealSlot, recipeId: string) => void;
  onUpdateServings: (day: WeekdayId, slot: MealSlot, servings: number) => void;
  onRemoveMeal: (day: WeekdayId, slot: MealSlot) => void;
  onClearWeek: () => void;
  onRegeneratePlan: () => void;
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
  onOpenRecipeDetail,
  onGoToRecipes,
}: WeeklyPlannerViewProps) {
  const [selectedDay, setSelectedDay] = useState<WeekdayId>("shanbeh");
  const [pickerTarget, setPickerTarget] = useState<{
    day: WeekdayId;
    slot: MealSlot;
  } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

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

  return (
    <div className="space-y-5">
      {/* Diagnostics Banner (only when constraints or budget need explanation) */}
      {diagnostics &&
        (diagnostics.warningsFa.length > 0 ||
          diagnostics.substitutionsFa.length > 0) && (
          <div className="rounded-2xl border border-[#fde68a] bg-[#fef6e7] px-4 py-3 text-xs sm:text-sm text-[#92400e] flex items-start gap-2.5">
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
            </div>
          </div>
        )}

      {/* Compact 7-Day Illustration Matrix */}
      <Card padding="md">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
          <h1 className="text-base font-bold text-[#1c1d1b]">برنامه هفته</h1>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onRegeneratePlan}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5b8c2c] hover:text-[#456b20] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>چیدمان پیشنهادی جدید</span>
            </button>

            {totalPlannedInWeek > 0 && (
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
                      بله، پاک کن
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmClear(false)}
                    >
                      خیر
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

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {WEEKDAY_ORDER.map((day) => {
            const isSelected = day === selectedDay;
            const dayPlan = weeklyPlan[day] ?? {};

            return (
              <div
                key={day}
                onClick={() => setSelectedDay(day)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedDay(day);
                  }
                }}
                className={`rounded-xl p-1 sm:p-1.5 border transition-colors cursor-pointer ${
                  isSelected
                    ? "border-[#6da338] bg-[#f1f7eb]/60"
                    : "border-transparent bg-[#fafaf8] hover:bg-[#f3f3ef]"
                }`}
              >
                <div className="flex justify-center mb-1.5">
                  <span
                    className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[11px] sm:text-xs font-semibold ${
                      isSelected
                        ? "bg-[#6da338] text-white"
                        : "text-[#62645c]"
                    }`}
                  >
                    <span className="sm:hidden">{WEEKDAY_SHORT_FA[day]}</span>
                    <span className="hidden sm:inline">
                      {WEEKDAY_LABELS_FA[day]}
                    </span>
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  {household.preferredSlots.map((slot) => {
                    const planned = dayPlan[slot];
                    const recipe = planned
                      ? RECIPE_MAP.get(planned.recipeId)
                      : undefined;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDay(day);
                          setPickerTarget({ day, slot });
                        }}
                        title={`${WEEKDAY_LABELS_FA[day]} · ${MEAL_SLOT_LABELS_FA[slot]}${
                          recipe ? `: ${recipe.nameFa}` : ""
                        }`}
                        className={`w-full h-10 sm:h-11 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                          recipe
                            ? "bg-white border border-[#ecebe6] hover:border-[#6da338]"
                            : "bg-[#f3f3ef]/80 hover:bg-[#ecebe6] text-[#84867e] hover:text-[#1c1d1b]"
                        }`}
                      >
                        {recipe ? (
                          <IngredientIcon
                            illustrationKey={recipe.illustrationKey}
                            alt={recipe.nameFa}
                            size="sm"
                            className="bg-transparent"
                          />
                        ) : (
                          <Plus className="w-3.5 h-3.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Selected Day Meal List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm sm:text-base font-bold text-[#1c1d1b]">
            {WEEKDAY_LABELS_FA[selectedDay]}
          </h2>
          <span className="text-xs text-[#84867e]">
            برای {toPersianDigits(household.membersCount)} نفر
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
                  className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border border-[#ecebe6] bg-white/70 hover:bg-white text-right transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#f3f3ef] flex items-center justify-center text-[#62645c]">
                      <Plus className="w-4 h-4" />
                    </span>
                    <div>
                      <span className="text-xs font-semibold text-[#62645c] block">
                        {MEAL_SLOT_LABELS_FA[slot]}
                      </span>
                      <span className="text-xs text-[#84867e]">
                        افزودن غذا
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
                className="bg-white border border-[#ecebe6] rounded-2xl p-3 sm:p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenRecipeDetail(recipe)}
                    className="shrink-0 cursor-pointer"
                  >
                    <IngredientIcon
                      illustrationKey={recipe.illustrationKey}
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

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="hidden sm:flex items-center gap-1 pl-2">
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
                    <span className="text-xs font-medium px-1 text-[#62645c]">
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

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPickerTarget({ day: selectedDay, slot })}
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">تعویض</span>
                  </Button>
                  <button
                    type="button"
                    onClick={() => onRemoveMeal(selectedDay, slot)}
                    aria-label={`حذف ${recipe.nameFa}`}
                    className="h-8 w-8 rounded-lg text-[#84867e] hover:text-[#b91c1c] hover:bg-[#fef2f2] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {totalPlannedInWeek === 0 && (
        <Card padding="lg" className="text-center">
          <UtensilsCrossed className="w-7 h-7 text-[#84867e] mx-auto mb-2 opacity-60" />
          <p className="text-sm font-semibold text-[#1c1d1b]">
            برنامه این هفته خالی است
          </p>
          <p className="text-xs text-[#62645c] mt-1 mb-4">
            از دستور غذاها یا دکمه‌های بالا وعده‌های هفته را انتخاب کنید.
          </p>
          <Button variant="primary" size="sm" onClick={onGoToRecipes}>
            مشاهده دستور غذاها
          </Button>
        </Card>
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
          onSelectRecipe={(recipeId) =>
            onAssignMeal(pickerTarget.day, pickerTarget.slot, recipeId)
          }
        />
      )}
    </div>
  );
}
