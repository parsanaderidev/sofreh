"use client";

import React, { useState } from "react";
import { Minus, Plus, RotateCcw, Sparkles } from "lucide-react";
import { AppIcon } from "@/components/ui/AppIcon";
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
  const [tab, setTab] = useState<SettingsTab>("household");
  const [adults, setAdults] = useState(household.adultsCount ?? 2);
  const [children, setChildren] = useState(household.childrenCount ?? 0);
  const [budget, setBudget] = useState(household.weeklyBudgetToman);
  const [dietary, setDietary] = useState<DietaryPattern>(
    household.dietaryPattern
  );
  const [allergies, setAllergies] = useState<AllergenId[]>(household.allergies);
  const [equipment, setEquipment] = useState<EquipmentId[]>(
    household.equipment
  );
  const [slots, setSlots] = useState<MealSlot[]>(household.preferredSlots);
  const [days, setDays] = useState<WeekdayId[]>(household.cookingDays);

  const toggleItem = <T extends string>(
    list: T[],
    setList: React.Dispatch<React.SetStateAction<T[]>>,
    item: T
  ) => {
    setList((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const buildPatch = (): Partial<HouseholdSettings> => ({
    adultsCount: adults,
    childrenCount: children,
    membersCount: computeEffectiveMembers(adults, children),
    weeklyBudgetToman: Math.max(200_000, budget),
    dietaryPattern: dietary,
    allergies,
    equipment: equipment.length ? equipment : ["stove"],
    preferredSlots: slots.length ? slots : ["lunch", "dinner"],
    cookingDays: days.length ? days : WEEKDAY_ORDER,
  });

  const handleSave = (regenerate = false) => {
    onSave(buildPatch());
    if (regenerate) onRegeneratePlan();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تنظیمات سفرهٔ خانواده"
      subtitle="تعداد نفرات، بودجه هفتگی و محدودیت‌های غذایی"
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-5">
        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-[10px] bg-[#F2ECE1]">
          {(
            [
              ["household", "خانواده و بودجه"],
              ["diet", "رژیم و حساسیت"],
              ["schedule", "وعده و وسایل"],
            ] as [SettingsTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`py-2 px-2 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                tab === id
                  ? "bg-[#FFFDF9] text-[#146C70]"
                  : "text-[#545B56] hover:text-[#1C201E]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "household" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-[10px] bg-[#F9F6F0] border border-[#E5DDD0] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1C201E]">
                  بزرگسال
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.max(1, a - 1))}
                    className="w-7 h-7 rounded-[7px] bg-[#FFFDF9] border border-[#E5DDD0] flex items-center justify-center cursor-pointer"
                  >
                    <AppIcon icon={Minus} size="xs" />
                  </button>
                  <span className="text-sm font-bold tabular-nums w-5 text-center">
                    {toPersianDigits(adults)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.min(10, a + 1))}
                    className="w-7 h-7 rounded-[7px] bg-[#FFFDF9] border border-[#E5DDD0] flex items-center justify-center cursor-pointer"
                  >
                    <AppIcon icon={Plus} size="xs" />
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-[10px] bg-[#F9F6F0] border border-[#E5DDD0] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1C201E]">
                  کودک
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setChildren((c) => Math.max(0, c - 1))}
                    className="w-7 h-7 rounded-[7px] bg-[#FFFDF9] border border-[#E5DDD0] flex items-center justify-center cursor-pointer"
                  >
                    <AppIcon icon={Minus} size="xs" />
                  </button>
                  <span className="text-sm font-bold tabular-nums w-5 text-center">
                    {toPersianDigits(children)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setChildren((c) => Math.min(8, c + 1))}
                    className="w-7 h-7 rounded-[7px] bg-[#FFFDF9] border border-[#E5DDD0] flex items-center justify-center cursor-pointer"
                  >
                    <AppIcon icon={Plus} size="xs" />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <label className="text-xs font-semibold text-[#1C201E]">
                  بودجهٔ هفتگی (تومان)
                </label>
                <span className="text-sm font-bold text-[#146C70] tabular-nums">
                  {formatToman(budget)}
                </span>
              </div>
              <input
                type="number"
                step={100000}
                min={200000}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value) || 0)}
                className="w-full h-10 px-3 rounded-[10px] bg-[#F9F6F0] border border-[#E5DDD0] text-sm font-semibold tabular-nums focus:outline-none focus:border-[#146C70]"
              />
              <div className="flex flex-wrap gap-1.5">
                {BUDGET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setBudget(preset)}
                    className={`px-2.5 py-1 rounded-[7px] text-xs tabular-nums transition-colors cursor-pointer ${
                      budget === preset
                        ? "bg-[#146C70] text-[#FFFDF9]"
                        : "bg-[#F2ECE1] text-[#545B56] hover:text-[#1C201E]"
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
          <div className="space-y-5">
            <div>
              <span className="block text-xs font-semibold text-[#1C201E] mb-2">
                الگوی غذایی
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {DIETARY_PATTERNS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setDietary(p)}
                    className={`py-2 px-3 rounded-[9px] border text-xs font-medium text-start transition-colors cursor-pointer ${
                      dietary === p
                        ? "bg-[#E7F2F2] border-[#146C70] text-[#0F5558]"
                        : "bg-[#F9F6F0] border-[#E5DDD0] text-[#545B56]"
                    }`}
                  >
                    {DIETARY_PATTERN_LABELS_FA[p].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#1C201E] mb-2">
                حساسیت‌ها (حذف قطعی از پیشنهادها)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {ALLERGENS.map((a) => {
                  const active = allergies.includes(a);
                  return (
                    <button
                      key={a}
                      type="button"
                      onClick={() => toggleItem(allergies, setAllergies, a)}
                      className={`px-3 py-1.5 rounded-[8px] border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#F7ECE7] border-[#B85A3A] text-[#9E3B33]"
                          : "bg-[#F9F6F0] border-[#E5DDD0] text-[#545B56]"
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
          <div className="space-y-5">
            <div>
              <span className="block text-xs font-semibold text-[#1C201E] mb-2">
                وعده‌های فعال
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {MEAL_SLOT_ORDER.map((s) => {
                  const active = slots.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleItem(slots, setSlots, s)}
                      className={`py-2 px-3 rounded-[9px] border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#E7F2F2] border-[#146C70] text-[#0F5558]"
                          : "bg-[#F9F6F0] border-[#E5DDD0] text-[#545B56]"
                      }`}
                    >
                      {MEAL_SLOT_LABELS_FA[s]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#1C201E] mb-2">
                روزهای آشپزی
              </span>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAY_ORDER.map((d) => {
                  const active = days.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleItem(days, setDays, d)}
                      className={`px-3 py-1.5 rounded-[8px] border text-xs font-medium transition-colors cursor-pointer ${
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
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#1C201E] mb-2">
                وسایل آشپزخانه
              </span>
              <div className="flex flex-wrap gap-1.5">
                {EQUIPMENTS.map((eq) => {
                  const active = equipment.includes(eq);
                  return (
                    <button
                      key={eq}
                      type="button"
                      onClick={() => toggleItem(equipment, setEquipment, eq)}
                      className={`px-3 py-1.5 rounded-[8px] border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#E7F2F2] border-[#146C70] text-[#0F5558]"
                          : "bg-[#F9F6F0] border-[#E5DDD0] text-[#545B56]"
                      }`}
                    >
                      {EQUIPMENT_LABELS_FA[eq]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-4 border-t border-[#E5DDD0] flex flex-wrap items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onResetStarter();
              onClose();
            }}
          >
            <AppIcon icon={RotateCcw} size="xs" />
            <span>برنامه نمونه</span>
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="md"
              onClick={() => handleSave(false)}
            >
              ذخیره
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => handleSave(true)}
            >
              <AppIcon icon={Sparkles} size="sm" />
              <span>ذخیره و چیدمان مجدد</span>
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
