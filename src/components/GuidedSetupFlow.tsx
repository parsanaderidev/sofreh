"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, Check, Minus, Plus, Search } from "lucide-react";
import { SofrehLogo } from "@/components/brand/SofrehLogo";
import { AppIcon } from "@/components/ui/AppIcon";
import { Button } from "@/components/ui/Button";
import { IngredientIcon } from "@/components/ui/IngredientIcon";
import {
  CornerOrnaments,
  GirihBackdrop,
  ShamsehDivider,
} from "@/components/ui/PersianOrnaments";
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

const BUDGET_PRESETS = [1_500_000, 2_500_000, 3_500_000, 5_000_000];

const TIME_LIMIT_OPTIONS = [
  { value: 25, label: "تا ۲۵ دقیقه (سریع)" },
  { value: 45, label: "تا ۴۵ دقیقه (متوسط)" },
  { value: 75, label: "تا ۷۵ دقیقه (مفصل)" },
  { value: 180, label: "محدودیتی ندارد" },
];

const DIFFICULTY_OPTIONS: { value: CookingDifficulty; label: string }[] = [
  { value: "easy", label: "ساده و روزمره" },
  { value: "moderate", label: "متوسط" },
  { value: "elaborate", label: "مجلسی و زمان‌بر" },
];

export function GuidedSetupFlow({
  initialHousehold,
  onComplete,
  onSkip,
}: GuidedSetupFlowProps) {
  const [step, setStep] = useState(1);
  const [adults, setAdults] = useState(initialHousehold.adultsCount ?? 2);
  const [children, setChildren] = useState(initialHousehold.childrenCount ?? 0);
  const [slots, setSlots] = useState<MealSlot[]>(
    initialHousehold.preferredSlots?.length
      ? initialHousehold.preferredSlots
      : ["breakfast", "lunch", "dinner"]
  );
  const [days, setDays] = useState<WeekdayId[]>(
    initialHousehold.cookingDays?.length
      ? initialHousehold.cookingDays
      : WEEKDAY_ORDER
  );
  const [cuisines, setCuisines] = useState<CuisineTag[]>(
    initialHousehold.cuisinePreferences?.length
      ? initialHousehold.cuisinePreferences
      : ["iranian"]
  );
  const [dietary, setDietary] = useState<DietaryPattern>(
    initialHousehold.dietaryPattern ?? "none"
  );
  const [allergies, setAllergies] = useState<AllergenId[]>(
    initialHousehold.allergies ?? []
  );
  const [disliked, setDisliked] = useState<string[]>(
    initialHousehold.dislikedIngredientIds ?? []
  );
  const [dislikeQuery, setDislikeQuery] = useState("");
  const [equipment, setEquipment] = useState<EquipmentId[]>(
    initialHousehold.equipment?.length ? initialHousehold.equipment : ["stove"]
  );
  const [maxMinutes, setMaxMinutes] = useState(
    initialHousehold.maxCookTimeMinutes ?? 75
  );
  const [difficulty, setDifficulty] = useState<CookingDifficulty>(
    initialHousehold.preferredDifficulty &&
      initialHousehold.preferredDifficulty !== "any"
      ? initialHousehold.preferredDifficulty
      : "moderate"
  );
  const [budget, setBudget] = useState(
    initialHousehold.weeklyBudgetToman || 2_500_000
  );
  const [pantry, setPantry] = useState<string[]>(
    initialHousehold.pantryStaples ?? []
  );

  const toggleItem = <T extends string>(
    setList: React.Dispatch<React.SetStateAction<T[]>>,
    item: T
  ) => {
    setList((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const filteredIngredients = useMemo(() => {
    const q = dislikeQuery.trim().toLowerCase();
    return INGREDIENT_CATALOG.filter((ing) =>
      q ? ing.nameFa.toLowerCase().includes(q) : true
    ).slice(0, 24);
  }, [dislikeQuery]);

  const pantryCandidates = useMemo(
    () =>
      INGREDIENT_CATALOG.filter((i) =>
        [
          "persian-rice",
          "onion",
          "garlic",
          "tomato-paste",
          "cooking-oil",
          "turmeric",
          "salt-pepper",
          "saffron",
          "lentil",
          "split-pea",
        ].includes(i.id)
      ),
    []
  );

  const handleFinish = () => {
    const finalSettings: HouseholdSettings = {
      ...initialHousehold,
      adultsCount: adults,
      childrenCount: children,
      membersCount: computeEffectiveMembers(adults, children),
      preferredSlots: slots.length ? slots : ["lunch", "dinner"],
      cookingDays: days.length ? days : WEEKDAY_ORDER,
      cuisinePreferences: cuisines.length ? cuisines : ["iranian"],
      dietaryPattern: dietary,
      allergies,
      dislikedIngredientIds: disliked,
      equipment: equipment.length ? equipment : ["stove"],
      maxCookTimeMinutes: maxMinutes,
      preferredDifficulty: difficulty,
      weeklyBudgetToman: Math.max(300_000, budget),
      pantryStaples: pantry,
      setupCompleted: true,
    };
    onComplete(finalSettings);
  };

  const progressPercent = (step / TOTAL_STEPS) * 100;

  return (
    <div className="relative min-h-screen bg-[#F9F6F0] text-[#1C201E] flex flex-col border-t-[3px] border-t-[#146C70]">
      <GirihBackdrop />

      {/* Top Bar */}
      <header className="relative max-w-2xl w-full mx-auto px-5 pt-6 pb-4 flex items-center justify-between">
        <SofrehLogo size={28} showWordmark showTagline />
        <button
          type="button"
          onClick={onSkip}
          className="text-xs font-semibold text-[#545B56] hover:text-[#146C70] cursor-pointer"
        >
          رد کردن و ورود به برنامه
        </button>
      </header>

      {/* Main Manuscript Card */}
      <main className="relative flex-1 max-w-2xl w-full mx-auto px-4 sm:px-5 py-4 sm:py-8 flex flex-col justify-center">
        <div className="relative rounded-[18px] bg-[#FFFDF9] border border-[#E5DDD0] sofreh-paper-shadow p-6 sm:p-8 space-y-6">
          <CornerOrnaments />

          {/* Progress Header */}
          <div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#545B56] mb-2 tabular-nums">
              <span className="text-[#146C70]">چیدمان اولیه سفره</span>
              <span>
                گام {toPersianDigits(step)} از {toPersianDigits(TOTAL_STEPS)}
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#F2ECE1] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#146C70] rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <ShamsehDivider />

          {/* Step Content */}
          <div className="space-y-5 min-h-[240px]">
            {step === 1 && (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-[#1C201E]">
                    سفره برای چند نفر چیده می‌شود؟
                  </h1>
                  <p className="mt-1.5 text-[13px] text-[#545B56]">
                    مقدار مواد لازم و برآورد هزینه بر اساس تعداد اعضای خانه محاسبه می‌شود.
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="p-4 rounded-[12px] bg-[#F9F6F0] border border-[#E5DDD0] flex items-center justify-between">
                    <div>
                      <span className="block text-sm font-bold">بزرگسال</span>
                      <span className="text-xs text-[#545B56]">۱۲ سال به بالا</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setAdults((a) => Math.max(1, a - 1))}
                        className="w-8 h-8 rounded-[8px] bg-[#FFFDF9] border border-[#E5DDD0] flex items-center justify-center cursor-pointer"
                      >
                        <AppIcon icon={Minus} size="xs" />
                      </button>
                      <span className="text-base font-bold tabular-nums w-6 text-center">
                        {toPersianDigits(adults)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAdults((a) => Math.min(10, a + 1))}
                        className="w-8 h-8 rounded-[8px] bg-[#FFFDF9] border border-[#E5DDD0] flex items-center justify-center cursor-pointer"
                      >
                        <AppIcon icon={Plus} size="xs" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-[12px] bg-[#F9F6F0] border border-[#E5DDD0] flex items-center justify-between">
                    <div>
                      <span className="block text-sm font-bold">کودک</span>
                      <span className="text-xs text-[#545B56]">پیمانهٔ کوچک‌تر</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setChildren((c) => Math.max(0, c - 1))}
                        className="w-8 h-8 rounded-[8px] bg-[#FFFDF9] border border-[#E5DDD0] flex items-center justify-center cursor-pointer"
                      >
                        <AppIcon icon={Minus} size="xs" />
                      </button>
                      <span className="text-base font-bold tabular-nums w-6 text-center">
                        {toPersianDigits(children)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setChildren((c) => Math.min(8, c + 1))}
                        className="w-8 h-8 rounded-[8px] bg-[#FFFDF9] border border-[#E5DDD0] flex items-center justify-center cursor-pointer"
                      >
                        <AppIcon icon={Plus} size="xs" />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold">
                    کدام وعده‌ها در برنامه باشند؟
                  </h1>
                  <p className="mt-1.5 text-[13px] text-[#545B56]">
                    فقط وعده‌هایی را انتخاب کنید که معمولاً در خانه آماده می‌شوند.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {MEAL_SLOT_ORDER.map((s) => {
                    const active = slots.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleItem(setSlots, s)}
                        className={`p-4 rounded-[12px] border text-start flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? "bg-[#E7F2F2] border-[#146C70] text-[#0F5558]"
                            : "bg-[#F9F6F0] border-[#E5DDD0] text-[#1C201E]"
                        }`}
                      >
                        <span className="text-sm font-semibold">
                          {MEAL_SLOT_LABELS_FA[s]}
                        </span>
                        {active && (
                          <AppIcon
                            icon={Check}
                            size="sm"
                            className="text-[#146C70]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold">
                    کدام روزها آشپزی می‌کنید؟
                  </h1>
                  <p className="mt-1.5 text-[13px] text-[#545B56]">
                    روزهایی را که بیرون غذا می‌خورید می‌توانید از انتخاب خارج کنید.
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {WEEKDAY_ORDER.map((d) => {
                    const active = days.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleItem(setDays, d)}
                        className={`py-3 px-3 rounded-[10px] border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? "bg-[#146C70] border-[#146C70] text-[#FFFDF9]"
                            : "bg-[#F9F6F0] border-[#E5DDD0] text-[#545B56]"
                        }`}
                      >
                        {WEEKDAY_LABELS_FA[d]}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold">
                    چه سبک غذاهایی را بیشتر می‌پسندید؟
                  </h1>
                  <p className="mt-1.5 text-[13px] text-[#545B56]">
                    غذاهای ایرانی پایهٔ اصلی هستند؛ سبک‌های دیگر را هم می‌توانید اضافه کنید.
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {CUISINE_OPTIONS.map((c) => {
                    const active = cuisines.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleItem(setCuisines, c)}
                        className={`p-3.5 rounded-[10px] border text-xs font-semibold text-start transition-colors cursor-pointer ${
                          active
                            ? "bg-[#E7F2F2] border-[#146C70] text-[#0F5558]"
                            : "bg-[#F9F6F0] border-[#E5DDD0] text-[#1C201E]"
                        }`}
                      >
                        {CUISINE_LABELS_FA[c]}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 5 && (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold">
                    آیا الگوی غذایی خاصی دارید؟
                  </h1>
                  <p className="mt-1.5 text-[13px] text-[#545B56]">
                    انتخاب شما در پیشنهادهای هفتگی کاملاً رعایت می‌شود.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {DIETARY_OPTIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDietary(d)}
                      className={`p-3.5 rounded-[10px] border text-xs font-semibold text-start transition-colors cursor-pointer ${
                        dietary === d
                          ? "bg-[#E7F2F2] border-[#146C70] text-[#0F5558]"
                          : "bg-[#F9F6F0] border-[#E5DDD0] text-[#1C201E]"
                      }`}
                    >
                      {DIETARY_PATTERN_LABELS_FA[d].label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 6 && (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold">
                    حساسیت غذایی دارید؟
                  </h1>
                  <p className="mt-1.5 text-[13px] text-[#545B56]">
                    موارد انتخاب‌شده به صورت قطعی از برنامهٔ هفته حذف می‌شوند.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ALLERGEN_OPTIONS.map((a) => {
                    const active = allergies.includes(a);
                    return (
                      <button
                        key={a}
                        type="button"
                        onClick={() => toggleItem(setAllergies, a)}
                        className={`px-3.5 py-2 rounded-[10px] border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? "bg-[#F7ECE7] border-[#B85A3A] text-[#9E3B33]"
                            : "bg-[#F9F6F0] border-[#E5DDD0] text-[#1C201E]"
                        }`}
                      >
                        {ALLERGEN_LABELS_FA[a]}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 7 && (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold">
                    موادی که دوست ندارید؟ (اختیاری)
                  </h1>
                  <p className="mt-1.5 text-[13px] text-[#545B56]">
                    غذاهایی که این مواد را دارند در پیشنهادهای شما قرار نمی‌گیرند.
                  </p>
                </div>
                <div className="relative flex items-center">
                  <AppIcon
                    icon={Search}
                    size="sm"
                    className="text-[#8A8E88] absolute start-3 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={dislikeQuery}
                    onChange={(e) => setDislikeQuery(e.target.value)}
                    placeholder="جستجوی ماده اولیه..."
                    className="w-full h-10 ps-9 pe-3 rounded-[10px] bg-[#F9F6F0] border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#146C70]"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto">
                  {filteredIngredients.map((ing) => {
                    const active = disliked.includes(ing.id);
                    return (
                      <button
                        key={ing.id}
                        type="button"
                        onClick={() => toggleItem(setDisliked, ing.id)}
                        className={`p-2.5 rounded-[10px] border flex items-center gap-2 text-xs font-medium text-start transition-colors cursor-pointer ${
                          active
                            ? "bg-[#F7ECE7] border-[#B85A3A] text-[#9E3B33]"
                            : "bg-[#F9F6F0] border-[#E5DDD0] text-[#1C201E]"
                        }`}
                      >
                        <IngredientIcon
                          ingredientId={ing.id}
                          category={ing.category}
                          alt={ing.nameFa}
                          size="xs"
                        />
                        <span className="truncate">{ing.nameFa}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 8 && (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold">
                    چه وسایلی در آشپزخانه دارید؟
                  </h1>
                  <p className="mt-1.5 text-[13px] text-[#545B56]">
                    فقط دستورهایی پیشنهاد می‌شوند که با وسایل شما قابل پخت باشند.
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {EQUIPMENT_OPTIONS.map((eq) => {
                    const active = equipment.includes(eq);
                    return (
                      <button
                        key={eq}
                        type="button"
                        onClick={() => toggleItem(setEquipment, eq)}
                        className={`p-3 rounded-[10px] border text-xs font-semibold text-start transition-colors cursor-pointer ${
                          active
                            ? "bg-[#E7F2F2] border-[#146C70] text-[#0F5558]"
                            : "bg-[#F9F6F0] border-[#E5DDD0] text-[#1C201E]"
                        }`}
                      >
                        {EQUIPMENT_LABELS_FA[eq]}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 9 && (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold">
                    زمان و سبک آشپزی روزانه
                  </h1>
                  <p className="mt-1.5 text-[13px] text-[#545B56]">
                    حداکثر زمان آماده‌سازی و پخت که معمولاً در روزهای هفته دارید.
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {TIME_LIMIT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setMaxMinutes(opt.value)}
                        className={`p-3.5 rounded-[10px] border text-xs font-semibold text-start transition-colors cursor-pointer ${
                          maxMinutes === opt.value
                            ? "bg-[#E7F2F2] border-[#146C70] text-[#0F5558]"
                            : "bg-[#F9F6F0] border-[#E5DDD0] text-[#1C201E]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {DIFFICULTY_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setDifficulty(opt.value)}
                        className={`p-3 rounded-[10px] border text-xs font-semibold text-center transition-colors cursor-pointer ${
                          difficulty === opt.value
                            ? "bg-[#146C70] border-[#146C70] text-[#FFFDF9]"
                            : "bg-[#F9F6F0] border-[#E5DDD0] text-[#545B56]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {step === 10 && (
              <>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold">
                    بودجهٔ خرید هفتگی و اقلام خانه
                  </h1>
                  <p className="mt-1.5 text-[13px] text-[#545B56]">
                    سقف بودجهٔ خرید هفتگی را مشخص کنید تا برنامهٔ غذایی متناسب چیده شود.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold">
                      بودجه هفتگی (تومان)
                    </span>
                    <span className="text-base font-bold text-[#146C70] tabular-nums">
                      {formatToman(budget)}
                    </span>
                  </div>
                  <input
                    type="number"
                    step={100000}
                    min={300000}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value) || 0)}
                    className="w-full h-11 px-3.5 rounded-[10px] bg-[#F9F6F0] border border-[#E5DDD0] text-sm font-bold tabular-nums focus:outline-none focus:border-[#146C70]"
                  />
                  <div className="flex flex-wrap gap-2">
                    {BUDGET_PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setBudget(p)}
                        className={`px-3 py-1.5 rounded-[8px] text-xs font-medium tabular-nums cursor-pointer ${
                          budget === p
                            ? "bg-[#146C70] text-[#FFFDF9]"
                            : "bg-[#F2ECE1] text-[#545B56]"
                        }`}
                      >
                        {formatToman(p)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold mb-2">
                    اقلامی که معمولاً در خانه دارید (اختیاری)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {pantryCandidates.map((ing) => {
                      const active = pantry.includes(ing.id);
                      return (
                        <button
                          key={ing.id}
                          type="button"
                          onClick={() => toggleItem(setPantry, ing.id)}
                          className={`px-3 py-1.5 rounded-[8px] border flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                            active
                              ? "bg-[#E7F2F2] border-[#146C70] text-[#0F5558]"
                              : "bg-[#F9F6F0] border-[#E5DDD0] text-[#545B56]"
                          }`}
                        >
                          <IngredientIcon
                            ingredientId={ing.id}
                            category={ing.category}
                            alt={ing.nameFa}
                            size="xs"
                          />
                          <span>{ing.nameFa}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer Navigation */}
          <div className="pt-5 border-t border-[#E5DDD0] flex items-center justify-between gap-3">
            {step > 1 ? (
              <Button
                variant="secondary"
                size="lg"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
              >
                <AppIcon icon={ArrowRight} size="sm" />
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
                ساخت برنامهٔ هفته
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
