"use client";

import React, { useState } from "react";
import { Minus, Plus, RotateCcw, Sparkles, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatToman, toPersianDigits } from "@/lib/format";
import type { DietaryPattern, HouseholdSettings } from "@/lib/types";
import {
  computeEffectiveMembers,
  DIETARY_PATTERN_LABELS_FA,
} from "@/lib/types";

interface HouseholdSetupModalProps {
  open: boolean;
  onClose: () => void;
  household: HouseholdSettings;
  onSave: (patch: Partial<HouseholdSettings>) => void;
  onRegeneratePlan: () => void;
  onResetStarter: () => void;
}

const BUDGET_PRESETS = [1_500_000, 2_500_000, 3_500_000, 5_000_000];
const DIETARY_PATTERNS: DietaryPattern[] = [
  "none",
  "vegetarian",
  "vegan",
  "pescatarian",
  "low-carb",
  "high-protein",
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
      title="تنظیمات خانواده و بودجه"
      subtitle="تغییرات بلافاصله در محاسبه هزینه و لیست خرید اعمال می‌شوند."
      maxWidthClass="max-w-lg"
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
  const [adults, setAdults] = useState(household.adultsCount);
  const [children, setChildren] = useState(household.childrenCount);
  const [budget, setBudget] = useState(String(household.weeklyBudgetToman));
  const [dietaryPattern, setDietaryPattern] = useState<DietaryPattern>(
    household.dietaryPattern
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const effectiveMembers = computeEffectiveMembers(adults, children);
  const parsedBudgetPreview = Number(budget.replace(/[^\d]/g, "")) || 0;

  const handleSave = (e: React.FormEvent, regenerate = false) => {
    e.preventDefault();
    onSave({
      adultsCount: adults,
      childrenCount: children,
      membersCount: effectiveMembers,
      weeklyBudgetToman: parsedBudgetPreview,
      dietaryPattern,
      setupCompleted: true,
    });
    if (regenerate) {
      setTimeout(() => onRegeneratePlan(), 0);
    }
    onClose();
  };

  return (
    <form onSubmit={(e) => handleSave(e, false)} className="space-y-5">
      {/* Adults & Children */}
      <div>
        <span className="flex items-center gap-1.5 text-sm font-semibold text-[#1c1d1b] mb-2">
          <Users className="w-4 h-4 text-[#6da338]" />
          <span>اعضای خانواده ({toPersianDigits(effectiveMembers)} سهم)</span>
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex items-center justify-between p-3 rounded-xl border border-[#ecebe6] bg-[#fafaf8]">
            <span className="text-xs font-medium text-[#62645c]">بزرگسال</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAdults((a) => Math.max(1, a - 1))}
                aria-label="کاهش بزرگسال"
                className="w-7 h-7 rounded-lg border border-[#ecebe6] bg-white flex items-center justify-center hover:bg-[#f3f3ef] cursor-pointer"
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
                className="w-7 h-7 rounded-lg border border-[#ecebe6] bg-white flex items-center justify-center hover:bg-[#f3f3ef] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl border border-[#ecebe6] bg-[#fafaf8]">
            <span className="text-xs font-medium text-[#62645c]">کودک</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setChildren((c) => Math.max(0, c - 1))}
                aria-label="کاهش کودک"
                className="w-7 h-7 rounded-lg border border-[#ecebe6] bg-white flex items-center justify-center hover:bg-[#f3f3ef] cursor-pointer"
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
                className="w-7 h-7 rounded-lg border border-[#ecebe6] bg-white flex items-center justify-center hover:bg-[#f3f3ef] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Budget */}
      <div>
        <label
          htmlFor="weekly-budget-input"
          className="flex items-center gap-1.5 text-sm font-semibold text-[#1c1d1b] mb-2"
        >
          <Wallet className="w-4 h-4 text-[#6da338]" />
          <span>بودجه هفتگی خرید (تومان)</span>
        </label>
        <input
          id="weekly-budget-input"
          type="text"
          inputMode="numeric"
          dir="ltr"
          value={budget}
          onChange={(e) => setBudget(e.target.value.replace(/[^\d]/g, ""))}
          className="w-full h-10 px-3 rounded-xl border border-[#ecebe6] bg-white text-left font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#6da338]"
          placeholder="3500000"
        />
        <p className="text-xs text-[#62645c] mt-1.5">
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
                  ? "bg-[#f1f7eb] border-[#6da338] text-[#456b20]"
                  : "bg-white border-[#ecebe6] text-[#62645c] hover:bg-[#f3f3ef]"
              }`}
            >
              {formatToman(preset)}
            </button>
          ))}
        </div>
      </div>

      {/* Dietary Pattern */}
      <div>
        <label
          htmlFor="dietary-pattern-select"
          className="block text-sm font-semibold text-[#1c1d1b] mb-2"
        >
          رژیم غذایی
        </label>
        <select
          id="dietary-pattern-select"
          value={dietaryPattern}
          onChange={(e) => setDietaryPattern(e.target.value as DietaryPattern)}
          className="w-full h-10 px-3 rounded-xl border border-[#ecebe6] bg-white text-sm text-[#1c1d1b] focus:outline-none focus:ring-2 focus:ring-[#6da338]"
        >
          {DIETARY_PATTERNS.map((p) => (
            <option key={p} value={p}>
              {DIETARY_PATTERN_LABELS_FA[p].label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#ecebe6]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onSave({ setupCompleted: false });
              onClose();
            }}
            className="text-xs font-medium text-[#5b8c2c] hover:underline cursor-pointer"
          >
            تنظیم گام‌به‌گام (۱۰ مرحله)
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
                className="text-[#b91c1c] font-semibold hover:underline cursor-pointer"
              >
                تأیید بازنشانی
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[#84867e] hover:text-[#1c1d1b] cursor-pointer"
              >
                انصراف
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1 text-xs text-[#84867e] hover:text-[#1c1d1b] cursor-pointer"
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
