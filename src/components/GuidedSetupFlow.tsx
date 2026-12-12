"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, Check, Minus, Plus, Search } from "lucide-react";
import { SofrehLogo } from "@/components/brand/SofrehLogo";
import { Button } from "@/components/ui/Button";
import { IngredientIcon } from "@/components/ui/IngredientIcon";
import { INGREDIENT_CATALOG } from "@/data/ingredients";
import { formatToman, toPersianDigits } from "@/lib/format";
import type {
  AllergenId,
  CookingDifficulty,
  CuisineTag,
  DietaryPattern,
  EquipmentId,
  HouseholdSettings,
  MealSlot,
  WeekdayId,
} from "@/lib/types";
import {
  ALLERGEN_LABELS_FA,
  computeEffectiveMembers,
  CUISINE_LABELS_FA,
  DIETARY_PATTERN_LABELS_FA,
  EQUIPMENT_LABELS_FA,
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

const TOTAL_STEPS = 10;

const CUISINE_OPTIONS: CuisineTag[] = [
  "iranian",
  "mediterranean",
  "italian",
  "asian",
  "turkish",
  "indian",
];

const DIETARY_OPTIONS: DietaryPattern[] = [
  "none",
  "vegetarian",
  "vegan",
  "pescatarian",
  "low-carb",
  "high-protein",
];

const ALLERGEN_OPTIONS: AllergenId[] = [
  "dairy",
  "egg",
  "gluten",
  "nuts",
  "fish",
  "soy",
  "sesame",
  "eggplant",
  "tomato",
];

const EQUIPMENT_OPTIONS: EquipmentId[] = [
  "stove",
  "oven",
  "microwave",
  "air-fryer",
  "rice-cooker",
  "pressure-cooker",
  "blender",
  "grill",
];

const TIME_OPTIONS: { label: string; value: number | null }[] = [
  { label: "سریع (تا ۲۰ دقیقه)", value: 20 },
  { label: "متوسط (تا ۴۵ دقیقه)", value: 45 },
  { label: "معمولی (تا ۹۰ دقیقه)", value: 90 },
  { label: "محدودیتی نیست", value: null },
];

const DIFFICULTY_OPTIONS: { label: string; value: CookingDifficulty | "any" }[] = [
  { label: "همه سطوح", value: "any" },
  { label: "ساده و روزمره", value: "easy" },
  { label: "متوسط", value: "moderate" },
];

const BUDGET_PRESETS = [
  { label: "۱٫۵ میلیون", value: 1_500_000 },
  { label: "۲٫۵ میلیون", value: 2_500_000 },
  { label: "۳٫۵ میلیون", value: 3_500_000 },
  { label: "۵ میلیون", value: 5_000_000 },
];

export function GuidedSetupFlow({
  initialHousehold,
  onComplete,
  onSkip,
}: GuidedSetupFlowProps) {
  const [step, setStep] = useState(1);

  const [adultsCount, setAdultsCount] = useState(initialHousehold.adultsCount);
  const [childrenCount, setChildrenCount] = useState(
    initialHousehold.childrenCount
  );
  const [preferredSlots, setPreferredSlots] = useState<MealSlot[]>(
    initialHousehold.preferredSlots
  );
  const [planningDays, setPlanningDays] = useState<WeekdayId[]>(
    initialHousehold.planningDays
  );
  const [cookingDays, setCookingDays] = useState<WeekdayId[]>(
    initialHousehold.cookingDays
  );
  const [cuisinePreferences, setCuisinePreferences] = useState<CuisineTag[]>(
    initialHousehold.cuisinePreferences
  );
  const [dietaryPattern, setDietaryPattern] = useState<DietaryPattern>(
    initialHousehold.dietaryPattern
  );
  const [allergies, setAllergies] = useState<AllergenId[]>(
    initialHousehold.allergies
  );
  const [allergySearch, setAllergySearch] = useState("");
  const [dislikedIngredientIds, setDislikedIngredientIds] = useState<string[]>(
    initialHousehold.dislikedIngredientIds
  );
  const [dislikeSearch, setDislikeSearch] = useState("");
  const [equipment, setEquipment] = useState<EquipmentId[]>(
    initialHousehold.equipment
  );
  const [maxCookTimeMinutes, setMaxCookTimeMinutes] = useState<number | null>(
    initialHousehold.maxCookTimeMinutes
  );
  const [preferredDifficulty, setPreferredDifficulty] = useState<
    CookingDifficulty | "any"
  >(initialHousehold.preferredDifficulty);
  const [preferBatchCooking, setPreferBatchCooking] = useState(
    initialHousehold.preferBatchCooking
  );
  const [budgetStr, setBudgetStr] = useState(
    String(initialHousehold.weeklyBudgetToman)
  );

  const effectiveMembers = computeEffectiveMembers(adultsCount, childrenCount);
  const parsedBudget = Number(budgetStr.replace(/[^\d]/g, "")) || 0;

  const filteredAllergens = useMemo(() => {
    const q = allergySearch.trim();
    if (!q) return ALLERGEN_OPTIONS;
    return ALLERGEN_OPTIONS.filter((a) => ALLERGEN_LABELS_FA[a].includes(q));
  }, [allergySearch]);

  const filteredIngredients = useMemo(() => {
    const q = dislikeSearch.trim();
    if (q) {
      return INGREDIENT_CATALOG.filter((i) => i.nameFa.includes(q));
    }
    const selectedSet = new Set(dislikedIngredientIds);
    const selected = INGREDIENT_CATALOG.filter((i) => selectedSet.has(i.id));
    const defaults = INGREDIENT_CATALOG.filter(
      (i) => !selectedSet.has(i.id)
    ).slice(0, 14);
    return [...selected, ...defaults];
  }, [dislikeSearch, dislikedIngredientIds]);

  const toggleItem = <T,>(
    list: T[],
    setter: React.Dispatch<React.SetStateAction<T[]>>,
    item: T,
    minOne = false
  ) => {
    setter((prev) => {
      if (prev.includes(item)) {
        return minOne && prev.length <= 1
          ? prev
          : prev.filter((x) => x !== item);
      }
      return [...prev, item];
    });
  };

  const handleFinish = () => {
    onComplete({
      ...initialHousehold,
      adultsCount,
      childrenCount,
      membersCount: effectiveMembers,
      weeklyBudgetToman: parsedBudget,
      preferredSlots,
      planningDays,
      cookingDays,
      cuisinePreferences,
      dietaryPattern,
      allergies,
      dislikedIngredientIds,
      equipment: equipment.length > 0 ? equipment : ["stove"],
      maxCookTimeMinutes,
      preferredDifficulty,
      preferBatchCooking,
      setupCompleted: true,
    });
  };

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="min-h-screen bg-[#fafaf8] flex flex-col justify-between px-4 py-6 sm:py-8">
      {/* Top Bar */}
      <div className="max-w-xl w-full mx-auto flex items-center justify-between">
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
      <div className="max-w-xl w-full mx-auto my-auto py-6">
        <div className="mb-6">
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

        <div className="bg-white border border-[#ecebe6] rounded-2xl p-6 sm:p-8">
          {/* Step 1: Household */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-[#1c1d1b]">
                  اعضای خانواده چند نفر هستند؟
                </h1>
                <p className="text-sm text-[#62645c] mt-1">
                  مقدار مواد اولیه و برآورد هزینه هر وعده بر این اساس تنظیم می‌شود.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 rounded-xl border border-[#ecebe6] bg-[#fafaf8]">
                  <div>
                    <span className="text-sm font-semibold text-[#1c1d1b] block">
                      بزرگسال
                    </span>
                    <span className="text-xs text-[#62645c]">
                      سهم کامل در هر وعده
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setAdultsCount((a) => Math.max(1, a - 1))}
                      aria-label="کاهش بزرگسال"
                      className="w-9 h-9 rounded-full border border-[#ecebe6] bg-white hover:bg-[#f3f3ef] flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-base font-bold">
                      {toPersianDigits(adultsCount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAdultsCount((a) => Math.min(15, a + 1))}
                      aria-label="افزایش بزرگسال"
                      className="w-9 h-9 rounded-full border border-[#ecebe6] bg-white hover:bg-[#f3f3ef] flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-[#ecebe6] bg-[#fafaf8]">
                  <div>
                    <span className="text-sm font-semibold text-[#1c1d1b] block">
                      کودک
                    </span>
                    <span className="text-xs text-[#62645c]">
                      سهم متناسب کودک در هر وعده
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setChildrenCount((c) => Math.max(0, c - 1))
                      }
                      aria-label="کاهش کودک"
                      className="w-9 h-9 rounded-full border border-[#ecebe6] bg-white hover:bg-[#f3f3ef] flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-base font-bold">
                      {toPersianDigits(childrenCount)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setChildrenCount((c) => Math.min(15, c + 1))
                      }
                      aria-label="افزایش کودک"
                      className="w-9 h-9 rounded-full border border-[#ecebe6] bg-white hover:bg-[#f3f3ef] flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#5b8c2c] font-medium">
                سهم معادل هر وعده: {toPersianDigits(effectiveMembers)} نفر
              </p>
            </div>
          )}

          {/* Step 2: Meal Slots */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-[#1c1d1b]">
                  کدام وعده‌ها را برنامه‌ریزی کنیم؟
                </h1>
                <p className="text-sm text-[#62645c] mt-1">
                  وعده‌هایی که می‌خواهید در برنامه هفتگی باشند انتخاب کنید.
                </p>
              </div>

              <div className="space-y-2.5">
                {MEAL_SLOT_ORDER.map((slot) => {
                  const active = preferredSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() =>
                        toggleItem(preferredSlots, setPreferredSlots, slot, true)
                      }
                      className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-right transition-colors cursor-pointer ${
                        active
                          ? "bg-[#f1f7eb] border-[#6da338] text-[#1c1d1b]"
                          : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#fafaf8]"
                      }`}
                    >
                      <span className="text-sm font-semibold">
                        {MEAL_SLOT_LABELS_FA[slot]}
                        {slot === "snack" && (
                          <span className="text-xs font-normal text-[#84867e] mr-1.5">
                            (اختیاری)
                          </span>
                        )}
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

          {/* Step 3: Days */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-[#1c1d1b]">
                  کدام روزهای هفته را برنامه‌ریزی کنیم؟
                </h1>
                <p className="text-sm text-[#62645c] mt-1">
                  روزهایی که نیاز به برنامه غذایی دارید و روزهایی که آشپزی می‌کنید مشخص کنید.
                </p>
              </div>

              <div>
                <span className="text-xs font-semibold text-[#62645c] block mb-2">
                  روزهای دارای برنامه
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {WEEKDAY_ORDER.map((day) => {
                    const active = planningDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          toggleItem(planningDays, setPlanningDays, day, true)
                        }
                        className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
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

              <div>
                <span className="text-xs font-semibold text-[#62645c] block mb-2">
                  روزهای آشپزی
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {WEEKDAY_ORDER.map((day) => {
                    const active = cookingDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          toggleItem(cookingDays, setCookingDays, day, true)
                        }
                        className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                          active
                            ? "bg-[#1c1d1b] border-[#1c1d1b] text-white"
                            : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#fafaf8]"
                        }`}
                      >
                        {WEEKDAY_LABELS_FA[day]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Food / Cuisine Preferences */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-[#1c1d1b]">
                  چه سبک غذاهایی را بیشتر می‌پسندید؟
                </h1>
                <p className="text-sm text-[#62645c] mt-1">
                  می‌توانید چند سبک را هم‌زمان انتخاب کنید.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {CUISINE_OPTIONS.map((cuisine) => {
                  const active = cuisinePreferences.includes(cuisine);
                  return (
                    <button
                      key={cuisine}
                      type="button"
                      onClick={() =>
                        toggleItem(
                          cuisinePreferences,
                          setCuisinePreferences,
                          cuisine
                        )
                      }
                      className={`p-3.5 rounded-xl border text-right text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#f1f7eb] border-[#6da338] text-[#456b20]"
                          : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#fafaf8]"
                      }`}
                    >
                      {CUISINE_LABELS_FA[cuisine]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 5: Dietary Pattern */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-[#1c1d1b]">
                  آیا رژیم غذایی خاصی دارید؟
                </h1>
                <p className="text-sm text-[#62645c] mt-1">
                  پیشنهادهای برنامه کاملاً مطابق با انتخاب شما فیلتر می‌شوند.
                </p>
              </div>

              <div className="space-y-2">
                {DIETARY_OPTIONS.map((pattern) => {
                  const active = dietaryPattern === pattern;
                  const info = DIETARY_PATTERN_LABELS_FA[pattern];
                  return (
                    <button
                      key={pattern}
                      type="button"
                      onClick={() => setDietaryPattern(pattern)}
                      className={`w-full p-3.5 rounded-xl border text-right transition-colors cursor-pointer ${
                        active
                          ? "bg-[#f1f7eb] border-[#6da338]"
                          : "bg-white border-[#ecebe6] hover:bg-[#fafaf8]"
                      }`}
                    >
                      <span className="text-sm font-semibold text-[#1c1d1b] block">
                        {info.label}
                      </span>
                      <span className="text-xs text-[#62645c] mt-0.5 block">
                        {info.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 6: Allergies (Strict) */}
          {step === 6 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-[#1c1d1b]">
                  حساسیت یا محدودیت غذایی دارید؟
                </h1>
                <p className="text-sm text-[#62645c] mt-1">
                  این موارد به‌صورت قطعی از تمام پیشنهادها حذف می‌شوند (اختیاری).
                </p>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#84867e] absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={allergySearch}
                  onChange={(e) => setAllergySearch(e.target.value)}
                  placeholder="جستجوی حساسیت..."
                  className="w-full h-10 ps-9 pe-3 rounded-xl border border-[#ecebe6] bg-[#fafaf8] text-sm focus:outline-none focus:ring-2 focus:ring-[#6da338] focus:bg-white"
                />
              </div>

              {filteredAllergens.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#62645c]">
                  حساسیتی با این نام پیدا نشد.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {filteredAllergens.map((allergen) => {
                    const active = allergies.includes(allergen);
                    return (
                      <button
                        key={allergen}
                        type="button"
                        onClick={() =>
                          toggleItem(allergies, setAllergies, allergen)
                        }
                        className={`p-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? "bg-[#fef6e7] border-[#f59e0b] text-[#b45309]"
                            : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#fafaf8]"
                        }`}
                      >
                        {ALLERGEN_LABELS_FA[allergen]}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Step 7: Disliked Ingredients (Searchable + 3D Icons) */}
          {step === 7 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-[#1c1d1b]">
                  کدام مواد غذایی را دوست ندارید؟
                </h1>
                <p className="text-sm text-[#62645c] mt-1">
                  اختیاری — غذاهایی که شامل این مواد باشند پیشنهاد نمی‌شوند.
                </p>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#84867e] absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={dislikeSearch}
                  onChange={(e) => setDislikeSearch(e.target.value)}
                  placeholder="جستجوی ماده غذایی (مثلاً قارچ، بادمجان، سیر)..."
                  className="w-full h-10 ps-9 pe-3 rounded-xl border border-[#ecebe6] bg-[#fafaf8] text-sm focus:outline-none focus:ring-2 focus:ring-[#6da338] focus:bg-white"
                />
              </div>

              {filteredIngredients.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#62645c]">
                  ماده غذایی با این نام پیدا نشد.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pe-1">
                  {filteredIngredients.map((item) => {
                    const active = dislikedIngredientIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          toggleItem(
                            dislikedIngredientIds,
                            setDislikedIngredientIds,
                            item.id
                          )
                        }
                        className={`flex items-center gap-2.5 p-2 rounded-xl border text-right transition-colors cursor-pointer ${
                          active
                            ? "bg-[#fef6e7] border-[#f59e0b] text-[#b45309]"
                            : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#fafaf8]"
                        }`}
                      >
                        <IngredientIcon
                          ingredientId={item.id}
                          category={item.category}
                          alt={item.nameFa}
                          size="sm"
                        />
                        <span className="text-xs sm:text-sm font-medium truncate">
                          {item.nameFa}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              <p className="text-[11px] text-[#84867e]">
                برای یافتن سایر اقلام، نام ماده غذایی را در کادر بالا جستجو کنید.
              </p>
            </div>
          )}

          {/* Step 8: Kitchen Equipment */}
          {step === 8 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-[#1c1d1b]">
                  چه وسایل آشپزخانه‌ای دارید؟
                </h1>
                <p className="text-sm text-[#62645c] mt-1">
                  فقط غذاهایی پیشنهاد می‌شوند که با وسایل شما قابل پخت باشند.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {EQUIPMENT_OPTIONS.map((eq) => {
                  const active = equipment.includes(eq);
                  return (
                    <button
                      key={eq}
                      type="button"
                      onClick={() =>
                        toggleItem(equipment, setEquipment, eq, true)
                      }
                      className={`p-3 rounded-xl border text-right text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#f1f7eb] border-[#6da338] text-[#456b20]"
                          : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#fafaf8]"
                      }`}
                    >
                      {EQUIPMENT_LABELS_FA[eq]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 9: Cooking Preferences */}
          {step === 9 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-[#1c1d1b]">
                  زمان و سبک آشپزی چطور باشد؟
                </h1>
                <p className="text-sm text-[#62645c] mt-1">
                  حداکثر زمان آماده‌سازی و پخت را مشخص کنید.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <span className="text-xs font-semibold text-[#62645c] block mb-2">
                    حداکثر زمان کل
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {TIME_OPTIONS.map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setMaxCookTimeMinutes(opt.value)}
                        className={`p-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                          maxCookTimeMinutes === opt.value
                            ? "bg-[#f1f7eb] border-[#6da338] text-[#456b20]"
                            : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#fafaf8]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-xs font-semibold text-[#62645c] block mb-2">
                    سختی غذا
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {DIFFICULTY_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPreferredDifficulty(opt.value)}
                        className={`p-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                          preferredDifficulty === opt.value
                            ? "bg-[#f1f7eb] border-[#6da338] text-[#456b20]"
                            : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#fafaf8]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPreferBatchCooking((v) => !v)}
                  className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-right transition-colors cursor-pointer ${
                    preferBatchCooking
                      ? "bg-[#f1f7eb] border-[#6da338]"
                      : "bg-white border-[#ecebe6]"
                  }`}
                >
                  <div>
                    <span className="text-sm font-semibold text-[#1c1d1b] block">
                      پخت برای دو وعده (باقیمانده غذا)
                    </span>
                    <span className="text-xs text-[#62645c]">
                      در روزهایی که آشپزی نمی‌کنید، غذای روز قبل تکرار شود
                    </span>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                      preferBatchCooking
                        ? "bg-[#6da338] border-[#6da338] text-white"
                        : "border-[#dcdad3] bg-white"
                    }`}
                  >
                    {preferBatchCooking && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Step 10: Budget & Confirm */}
          {step === 10 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-[#1c1d1b]">
                  بودجه هفتگی و تأیید نهایی
                </h1>
                <p className="text-sm text-[#62645c] mt-1">
                  بودجه تقریبی خرید هفتگی را به تومان وارد کنید.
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
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
                  {BUDGET_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setBudgetStr(String(preset.value))}
                      className={`py-2 px-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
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

              <div className="divide-y divide-[#ecebe6] border border-[#ecebe6] rounded-xl bg-[#fafaf8] px-4 text-xs sm:text-sm">
                <div className="py-2.5 flex justify-between">
                  <span className="text-[#62645c]">خانواده</span>
                  <span className="font-semibold">
                    {toPersianDigits(adultsCount)} بزرگسال
                    {childrenCount > 0
                      ? ` و ${toPersianDigits(childrenCount)} کودک`
                      : ""}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-[#62645c]">رژیم غذایی</span>
                  <span className="font-semibold">
                    {DIETARY_PATTERN_LABELS_FA[dietaryPattern].label}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-[#62645c]">وعده‌ها</span>
                  <span className="font-semibold">
                    {preferredSlots.map((s) => MEAL_SLOT_LABELS_FA[s]).join("، ")}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-[#62645c]">روزهای برنامه</span>
                  <span className="font-semibold">
                    {toPersianDigits(planningDays.length)} روز در هفته
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-[#62645c]">حساسیت و موارد نامطلوب</span>
                  <span className="font-semibold">
                    {allergies.length + dislikedIngredientIds.length === 0
                      ? "ندارد"
                      : `${toPersianDigits(allergies.length)} حساسیت · ${toPersianDigits(dislikedIngredientIds.length)} مورد نامطلوب`}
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
