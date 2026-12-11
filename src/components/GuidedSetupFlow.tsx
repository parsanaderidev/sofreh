"use client";

import React, { useState } from "react";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { SofrehLogo } from "@/components/brand/SofrehLogo";
import { Button } from "@/components/ui/Button";
import { IngredientIcon } from "@/components/ui/IngredientIcon";
import { formatToman, toPersianDigits } from "@/lib/format";
import type { HouseholdSettings, MealSlot, WeekdayId } from "@/lib/types";
import {
  MEAL_SLOT_LABELS_FA,
  MEAL_SLOT_ORDER,
  WEEKDAY_LABELS_FA,
  WEEKDAY_ORDER,
} from "@/lib/types";

interface GuidedSetupFlowProps {
  initialHousehold: HouseholdSettings;
  onComplete: (settings: HouseholdSettings) => void;
  onSkip: () => void;
}

const TOTAL_STEPS = 6;

const BUDGET_PRESETS = [
  { label: "۲ میلیون تومان", value: 2_000_000 },
  { label: "۳٫۵ میلیون تومان", value: 3_500_000 },
  { label: "۵ میلیون تومان", value: 5_000_000 },
  { label: "۷ میلیون تومان", value: 7_000_000 },
];

const PANTRY_OPTIONS = [
  { id: "persian-rice", label: "برنج ایرانی" },
  { id: "onion", label: "پیاز" },
  { id: "potato", label: "سیب‌زمینی" },
  { id: "garlic", label: "سیر" },
  { id: "tomato-paste", label: "رب گوجه" },
  { id: "cooking-oil", label: "روغن" },
  { id: "egg", label: "تخم‌مرغ" },
  { id: "lentil", label: "عدس" },
  { id: "turmeric", label: "زردچوبه" },
  { id: "salt-pepper", label: "نمک و فلفل" },
];

export function GuidedSetupFlow({
  initialHousehold,
  onComplete,
  onSkip,
}: GuidedSetupFlowProps) {
  const [step, setStep] = useState(1);
  const [membersCount, setMembersCount] = useState(
    initialHousehold.membersCount
  );
  const [budgetStr, setBudgetStr] = useState(
    String(initialHousehold.weeklyBudgetToman)
  );
  const [preferredSlots, setPreferredSlots] = useState<MealSlot[]>(
    initialHousehold.preferredSlots
  );
  const [cookingDays, setCookingDays] = useState<WeekdayId[]>(
    initialHousehold.cookingDays
  );
  const [pantryStaples, setPantryStaples] = useState<string[]>(
    initialHousehold.pantryStaples
  );

  const parsedBudget = Number(budgetStr.replace(/[^\d]/g, "")) || 0;

  const toggleSlot = (slot: MealSlot) => {
    setPreferredSlots((prev) => {
      if (prev.includes(slot)) {
        return prev.length > 1 ? prev.filter((s) => s !== slot) : prev;
      }
      return MEAL_SLOT_ORDER.filter((s) => s === slot || prev.includes(s));
    });
  };

  const toggleDay = (day: WeekdayId) => {
    setCookingDays((prev) => {
      if (prev.includes(day)) {
        return prev.length > 1 ? prev.filter((d) => d !== day) : prev;
      }
      return WEEKDAY_ORDER.filter((d) => d === day || prev.includes(d));
    });
  };

  const togglePantry = (id: string) => {
    setPantryStaples((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFinish = () => {
    onComplete({
      ...initialHousehold,
      membersCount,
      weeklyBudgetToman: parsedBudget,
      preferredSlots,
      cookingDays,
      pantryStaples,
      setupCompleted: true,
    });
  };

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="min-h-screen bg-[#fafaf8] flex flex-col justify-between px-4 py-6 sm:py-10">
      {/* Top Bar */}
      <div className="max-w-lg w-full mx-auto flex items-center justify-between">
        <SofrehLogo size={32} />
        <button
          type="button"
          onClick={onSkip}
          className="text-xs font-medium text-[#62645c] hover:text-[#1c1d1b] px-2.5 py-1.5 rounded-lg hover:bg-[#f3f3ef] transition-colors cursor-pointer"
        >
          رد شدن و ورود به برنامه
        </button>
      </div>

      {/* Main Card */}
      <div className="max-w-lg w-full mx-auto my-auto py-8">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs text-[#62645c] mb-2">
            <span>
              مرحله {toPersianDigits(step)} از {toPersianDigits(TOTAL_STEPS)}
            </span>
            <span>{toPersianDigits(progressPct)}٪</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#ecebe6] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#6da338] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white border border-[#ecebe6] rounded-2xl p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#1c1d1b]">
                  خانواده شما چند نفر است؟
                </h1>
                <p className="text-sm text-[#62645c] mt-1.5">
                  مقادیر مواد اولیه و هزینه هر وعده بر اساس تعداد نفرات تنظیم می‌شود.
                </p>
              </div>

              <div className="flex items-center justify-center gap-6 py-6">
                <button
                  type="button"
                  onClick={() => setMembersCount((m) => Math.max(1, m - 1))}
                  aria-label="کاهش تعداد نفرات"
                  className="w-12 h-12 rounded-full border border-[#ecebe6] bg-[#fafaf8] hover:bg-[#f3f3ef] flex items-center justify-center text-[#1c1d1b] cursor-pointer"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <div className="text-center min-w-24">
                  <span className="text-4xl font-bold text-[#1c1d1b]">
                    {toPersianDigits(membersCount)}
                  </span>
                  <span className="block text-xs text-[#62645c] mt-1">نفر</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMembersCount((m) => Math.min(20, m + 1))}
                  aria-label="افزایش تعداد نفرات"
                  className="w-12 h-12 rounded-full border border-[#ecebe6] bg-[#fafaf8] hover:bg-[#f3f3ef] flex items-center justify-center text-[#1c1d1b] cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#1c1d1b]">
                  بودجه هفتگی خرید چقدر است؟
                </h1>
                <p className="text-sm text-[#62645c] mt-1.5">
                  یک مبلغ تقریبی به تومان وارد کنید؛ هر زمان بخواهید قابل تغییر است.
                </p>
              </div>

              <div>
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={budgetStr}
                  onChange={(e) =>
                    setBudgetStr(e.target.value.replace(/[^\d]/g, ""))
                  }
                  className="w-full h-12 px-4 rounded-xl border border-[#ecebe6] bg-[#fafaf8] text-left text-lg font-bold text-[#1c1d1b] focus:outline-none focus:ring-2 focus:ring-[#6da338] focus:bg-white"
                  placeholder="3500000"
                />
                <p className="text-sm font-semibold text-[#5b8c2c] mt-2">
                  {formatToman(parsedBudget)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {BUDGET_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setBudgetStr(String(preset.value))}
                    className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                      parsedBudget === preset.value
                        ? "bg-[#f1f7eb] border-[#6da338] text-[#456b20]"
                        : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#fafaf8]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#1c1d1b]">
                  کدام وعده‌ها را برنامه‌ریزی کنیم؟
                </h1>
                <p className="text-sm text-[#62645c] mt-1.5">
                  وعده‌هایی که معمولاً در خانه تهیه می‌کنید انتخاب کنید.
                </p>
              </div>

              <div className="space-y-2.5">
                {MEAL_SLOT_ORDER.map((slot) => {
                  const active = preferredSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => toggleSlot(slot)}
                      className={`w-full flex items-center justify-between p-4 rounded-xl border text-right transition-colors cursor-pointer ${
                        active
                          ? "bg-[#f1f7eb] border-[#6da338] text-[#1c1d1b]"
                          : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#fafaf8]"
                      }`}
                    >
                      <span className="text-sm font-semibold">
                        {MEAL_SLOT_LABELS_FA[slot]}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          active
                            ? "bg-[#6da338] border-[#6da338] text-white"
                            : "border-[#dcdad3] bg-white"
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#1c1d1b]">
                  کدام روزهای هفته آشپزی می‌کنید؟
                </h1>
                <p className="text-sm text-[#62645c] mt-1.5">
                  برای روزهای انتخابی شما پیشنهاد غذا چیده می‌شود.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {WEEKDAY_ORDER.map((day) => {
                  const active = cookingDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`py-3 px-3 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                        active
                          ? "bg-[#f1f7eb] border-[#6da338] text-[#456b20]"
                          : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#fafaf8]"
                      }`}
                    >
                      {WEEKDAY_LABELS_FA[day]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#1c1d1b]">
                  مواد اولیه‌ای که معمولاً در خانه دارید
                </h1>
                <p className="text-sm text-[#62645c] mt-1.5">
                  اختیاری — در لیست خرید مشخص می‌شوند تا خرید تکراری نداشته باشید.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {PANTRY_OPTIONS.map((item) => {
                  const active = pantryStaples.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => togglePantry(item.id)}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-right transition-colors cursor-pointer ${
                        active
                          ? "bg-[#f1f7eb] border-[#6da338] text-[#1c1d1b]"
                          : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#fafaf8]"
                      }`}
                    >
                      <IngredientIcon
                        ingredientId={item.id}
                        alt={item.label}
                        size="sm"
                      />
                      <span className="text-xs sm:text-sm font-medium truncate">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#1c1d1b]">
                  همه‌چیز آماده است
                </h1>
                <p className="text-sm text-[#62645c] mt-1.5">
                  برنامه هفته شما بر اساس اطلاعات زیر ساخته می‌شود:
                </p>
              </div>

              <div className="divide-y divide-[#ecebe6] border border-[#ecebe6] rounded-xl bg-[#fafaf8] px-4">
                <div className="py-3 flex items-center justify-between text-sm">
                  <span className="text-[#62645c]">تعداد نفرات</span>
                  <span className="font-semibold text-[#1c1d1b]">
                    {toPersianDigits(membersCount)} نفر
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between text-sm">
                  <span className="text-[#62645c]">بودجه هفتگی</span>
                  <span className="font-semibold text-[#5b8c2c]">
                    {formatToman(parsedBudget)}
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between text-sm">
                  <span className="text-[#62645c]">وعده‌ها</span>
                  <span className="font-semibold text-[#1c1d1b]">
                    {preferredSlots.map((s) => MEAL_SLOT_LABELS_FA[s]).join("، ")}
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between text-sm">
                  <span className="text-[#62645c]">روزهای برنامه</span>
                  <span className="font-semibold text-[#1c1d1b]">
                    {toPersianDigits(cookingDays.length)} روز در هفته
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Footer */}
          <div className="flex items-center justify-between gap-3 mt-8 pt-5 border-t border-[#ecebe6]">
            {step > 1 ? (
              <Button
                variant="ghost"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
              >
                <ArrowRight className="w-4 h-4" />
                <span>مرحله قبل</span>
              </Button>
            ) : (
              <div />
            )}

            {step < TOTAL_STEPS ? (
              <Button
                variant="primary"
                size="lg"
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
              >
                ادامه
              </Button>
            ) : (
              <Button variant="primary" size="lg" onClick={handleFinish}>
                ساخت برنامه هفته
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="h-4" />
    </div>
  );
}
