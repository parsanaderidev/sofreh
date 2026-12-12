"use client";

import React, { useState } from "react";
import { Minus, Plus, RotateCcw, Sparkles, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatToman, toPersianDigits } from "@/lib/format";
import type {
  AllergenId,
  DietaryPattern,
  EquipmentId,
  HouseholdSettings,
  MealSlot,
  WeekdayId,
} from "@/lib/types";
import {
  ALLERGEN_LABELS_FA,
  computeEffectiveMembers,
  DIETARY_PATTERN_LABELS_FA,
  EQUIPMENT_LABELS_FA,
  MEAL_SLOT_LABELS_FA,
  MEAL_SLOT_ORDER,
  WEEKDAY_LABELS_FA,
  WEEKDAY_ORDER,
} from "@/lib/types";

interface HouseholdSetupModalProps {
  open: boolean;
  onClose: () => void;
  household: HouseholdSettings;
  onSave: (patch: Partial<HouseholdSettings>) => void;
  onRegeneratePlan: () => void;
  onResetStarter: () => void;
}

type SettingsTab = "household" | "diet" | "schedule";

const BUDGET_PRESETS = [1_500_000, 2_500_000, 3_500_000, 5_000_000];
const DIETARY_PATTERNS: DietaryPattern[] = [
  "none",
  "vegetarian",
  "vegan",
  "pescatarian",
  "low-carb",
  "high-protein",
];
const ALLERGENS: AllergenId[] = [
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
const EQUIPMENTS: EquipmentId[] = [
  "stove",
  "oven",
  "microwave",
  "air-fryer",
  "rice-cooker",
  "pressure-cooker",
  "blender",
  "grill",
];

export function HouseholdSetupModal({
  open,
  onClose,
  household,
  onSave,
  onRegeneratePlan,
  onResetStarter,
}: HouseholdSetupModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تنظیمات سفره و خانواده"
      subtitle="همه تنظیمات مستقیماً در پیشنهادهای برنامه و لیست خرید اعمال می‌شوند."
      maxWidthClass="max-w-xl"
    >
      {open && (
        <HouseholdSetupForm
          key={`${household.adultsCount}-${household.childrenCount}-${household.weeklyBudgetToman}-${household.dietaryPattern}`}
          household={household}
          onClose={onClose}
          onSave={onSave}
          onRegeneratePlan={onRegeneratePlan}
          onResetStarter={onResetStarter}
        />
      )}
    </Modal>
  );
}

function HouseholdSetupForm({
  household,
  onClose,
  onSave,
  onRegeneratePlan,
  onResetStarter,
}: Omit<HouseholdSetupModalProps, "open">) {
  const [tab, setTab] = useState<SettingsTab>("household");
  const [adults, setAdults] = useState(household.adultsCount);
  const [children, setChildren] = useState(household.childrenCount);
  const [budget, setBudget] = useState(String(household.weeklyBudgetToman));
  const [dietaryPattern, setDietaryPattern] = useState<DietaryPattern>(
    household.dietaryPattern
  );
  const [allergies, setAllergies] = useState<AllergenId[]>(
    household.allergies
  );
  const [preferredSlots, setPreferredSlots] = useState<MealSlot[]>(
    household.preferredSlots
  );
  const [cookingDays, setCookingDays] = useState<WeekdayId[]>(
    household.cookingDays
  );
  const [equipment, setEquipment] = useState<EquipmentId[]>(
    household.equipment
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const effectiveMembers = computeEffectiveMembers(adults, children);
  const parsedBudgetPreview = Number(budget.replace(/[^\d]/g, "")) || 0;

  const toggleItem = <T,>(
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

  const handleSave = (e: React.FormEvent, regenerate = false) => {
    e.preventDefault();
    onSave({
      adultsCount: adults,
      childrenCount: children,
      membersCount: effectiveMembers,
      weeklyBudgetToman: parsedBudgetPreview,
      dietaryPattern,
      allergies,
      preferredSlots,
      cookingDays,
      equipment,
      setupCompleted: true,
    });
    if (regenerate) {
      setTimeout(() => onRegeneratePlan(), 0);
    }
    onClose();
  };

  return (
    <form onSubmit={(e) => handleSave(e, false)} className="space-y-5">
      {/* Tabs */}
      <div className="flex gap-1.5 border-b border-[#e4ddd0] pb-3">
        {(
          [
            { id: "household", label: "خانواده و بودجه" },
            { id: "diet", label: "رژیم و حساسیت‌ها" },
            { id: "schedule", label: "وعده‌ها و وسایل" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              tab === t.id
                ? "bg-[#3e6347] text-[#fffdf9]"
                : "bg-[#faf7f2] text-[#5c534a] hover:bg-[#f3ede3]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "household" && (
        <div className="space-y-5">
          <div>
            <span className="flex items-center gap-1.5 text-sm font-semibold text-[#1f1b18] mb-2">
              <Users className="w-4 h-4 text-[#3e6347]" />
              <span>
                اعضای سر سفره ({toPersianDigits(effectiveMembers)} نفر)
              </span>
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex items-center justify-between p-3 rounded-xl border border-[#e4ddd0] bg-[#faf7f2]">
                <span className="text-xs font-medium text-[#5c534a]">
                  بزرگسال
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.max(1, a - 1))}
                    aria-label="کاهش بزرگسال"
                    className="w-7 h-7 rounded-lg border border-[#e4ddd0] bg-[#fffdf9] flex items-center justify-center hover:bg-[#f3ede3] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold">
                    {toPersianDigits(adults)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.min(15, a + 1))}
                    aria-label="افزایش بزرگسال"
                    className="w-7 h-7 rounded-lg border border-[#e4ddd0] bg-[#fffdf9] flex items-center justify-center hover:bg-[#f3ede3] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl border border-[#e4ddd0] bg-[#faf7f2]">
                <span className="text-xs font-medium text-[#5c534a]">کودک</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setChildren((c) => Math.max(0, c - 1))}
                    aria-label="کاهش کودک"
                    className="w-7 h-7 rounded-lg border border-[#e4ddd0] bg-[#fffdf9] flex items-center justify-center hover:bg-[#f3ede3] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold">
                    {toPersianDigits(children)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setChildren((c) => Math.min(15, c + 1))}
                    aria-label="افزایش کودک"
                    className="w-7 h-7 rounded-lg border border-[#e4ddd0] bg-[#fffdf9] flex items-center justify-center hover:bg-[#f3ede3] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="weekly-budget-input"
              className="flex items-center gap-1.5 text-sm font-semibold text-[#1f1b18] mb-2"
            >
              <Wallet className="w-4 h-4 text-[#3e6347]" />
              <span>بودجه هفتگی خرید (تومان)</span>
            </label>
            <input
              id="weekly-budget-input"
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={budget}
              onChange={(e) => setBudget(e.target.value.replace(/[^\d]/g, ""))}
              className="w-full h-10 px-3 rounded-xl border border-[#e4ddd0] bg-[#fffdf9] text-left font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#3e6347]"
              placeholder="3500000"
            />
            <p className="text-xs text-[#5c534a] mt-1.5">
              مبلغ انتخابی: {formatToman(parsedBudgetPreview)}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setBudget(String(preset))}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    parsedBudgetPreview === preset
                      ? "bg-[#e8f0e8] border-[#3e6347] text-[#315039]"
                      : "bg-[#fffdf9] border-[#e4ddd0] text-[#5c534a] hover:bg-[#f3ede3]"
                  }`}
                >
                  {formatToman(preset)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "diet" && (
        <div className="space-y-4">
          <div>
            <span className="block text-sm font-semibold text-[#1f1b18] mb-2">
              رژیم غذایی
            </span>
            <div className="grid grid-cols-2 gap-2">
              {DIETARY_PATTERNS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setDietaryPattern(p)}
                  className={`p-2.5 rounded-xl border text-right text-xs font-medium transition-colors cursor-pointer ${
                    dietaryPattern === p
                      ? "bg-[#e8f0e8] border-[#3e6347] text-[#315039]"
                      : "bg-[#fffdf9] border-[#e4ddd0] text-[#5c534a] hover:bg-[#f3ede3]"
                  }`}
                >
                  {DIETARY_PATTERN_LABELS_FA[p].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#1f1b18] mb-2">
              حساسیت‌های غذایی (حذف قطعی)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ALLERGENS.map((a) => {
                const active = allergies.includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleItem(setAllergies, a)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#f7ece2] border-[#b86b35] text-[#b86b35]"
                        : "bg-[#fffdf9] border-[#e4ddd0] text-[#5c534a] hover:bg-[#f3ede3]"
                    }`}
                  >
                    {ALLERGEN_LABELS_FA[a]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === "schedule" && (
        <div className="space-y-4">
          <div>
            <span className="block text-sm font-semibold text-[#1f1b18] mb-2">
              وعده‌های موردنیاز
            </span>
            <div className="flex flex-wrap gap-1.5">
              {MEAL_SLOT_ORDER.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleItem(setPreferredSlots, s, true)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    preferredSlots.includes(s)
                      ? "bg-[#e8f0e8] border-[#3e6347] text-[#315039]"
                      : "bg-[#fffdf9] border-[#e4ddd0] text-[#5c534a] hover:bg-[#f3ede3]"
                  }`}
                >
                  {MEAL_SLOT_LABELS_FA[s]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#1f1b18] mb-2">
              روزهای پخت
            </span>
            <div className="flex flex-wrap gap-1.5">
              {WEEKDAY_ORDER.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleItem(setCookingDays, d, true)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    cookingDays.includes(d)
                      ? "bg-[#e8f0e8] border-[#3e6347] text-[#315039]"
                      : "bg-[#fffdf9] border-[#e4ddd0] text-[#5c534a] hover:bg-[#f3ede3]"
                  }`}
                >
                  {WEEKDAY_LABELS_FA[d]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#1f1b18] mb-2">
              وسایل آشپزخانه
            </span>
            <div className="flex flex-wrap gap-1.5">
              {EQUIPMENTS.map((eq) => (
                <button
                  key={eq}
                  type="button"
                  onClick={() => toggleItem(setEquipment, eq, true)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    equipment.includes(eq)
                      ? "bg-[#e8f0e8] border-[#3e6347] text-[#315039]"
                      : "bg-[#fffdf9] border-[#e4ddd0] text-[#5c534a] hover:bg-[#f3ede3]"
                  }`}
                >
                  {EQUIPMENT_LABELS_FA[eq]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#e4ddd0]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onSave({ setupCompleted: false });
              onClose();
            }}
            className="text-xs font-medium text-[#3e6347] hover:underline cursor-pointer"
          >
            تنظیم گام‌به‌گام
          </button>
          {confirmReset ? (
            <span className="inline-flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  onResetStarter();
                  setConfirmReset(false);
                  onClose();
                }}
                className="text-[#9e3b33] font-semibold hover:underline cursor-pointer"
              >
                تأیید بازنشانی
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[#8c8276] hover:text-[#1f1b18] cursor-pointer"
              >
                انصراف
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1 text-xs text-[#8c8276] hover:text-[#1f1b18] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>برنامه نمونه</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={(e) => handleSave(e, true)}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>ذخیره و چیدمان مجدد</span>
          </Button>
          <Button type="submit" variant="primary" size="sm">
            ذخیره
          </Button>
        </div>
      </div>
    </form>
  );
}
