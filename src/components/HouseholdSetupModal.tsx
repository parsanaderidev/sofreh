"use client";

import React, { useState } from "react";
import { Minus, Plus, RotateCcw, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatToman, toPersianDigits } from "@/lib/format";
import type { DietaryTag, HouseholdSettings } from "@/lib/types";
import { DIETARY_TAG_LABELS_FA } from "@/lib/types";

interface HouseholdSetupModalProps {
  open: boolean;
  onClose: () => void;
  household: HouseholdSettings;
  onSave: (patch: Partial<HouseholdSettings>) => void;
  onResetStarter: () => void;
}

const BUDGET_PRESETS = [2_000_000, 3_500_000, 5_000_000, 7_000_000];

const COMMON_DISLIKES = [
  "بادمجان",
  "ماهی",
  "اسفناج",
  "گردو",
  "کشمش",
  "لپه",
];

const DIETARY_TAGS: DietaryTag[] = [
  "budget-friendly",
  "quick",
  "high-protein",
  "vegetarian",
];

export function HouseholdSetupModal({
  open,
  onClose,
  household,
  onSave,
  onResetStarter,
}: HouseholdSetupModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تنظیمات خانواده و بودجه"
      subtitle="برنامه غذا و لیست خرید بر اساس تعداد نفرات و بودجه هفتگی شما تنظیم می‌شود."
      maxWidthClass="max-w-lg"
    >
      {open && (
        <HouseholdSetupForm
          key={`${household.membersCount}-${household.weeklyBudgetToman}`}
          household={household}
          onClose={onClose}
          onSave={onSave}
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
  onResetStarter,
}: Omit<HouseholdSetupModalProps, "open">) {
  const [members, setMembers] = useState(household.membersCount);
  const [budget, setBudget] = useState(String(household.weeklyBudgetToman));
  const [preferences, setPreferences] = useState<DietaryTag[]>(
    household.dietaryPreferences
  );
  const [dislikes, setDislikes] = useState<string[]>(
    household.dislikedIngredients
  );

  const togglePreference = (tag: DietaryTag) => {
    setPreferences((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleDislike = (item: string) => {
    setDislikes((prev) =>
      prev.includes(item) ? prev.filter((d) => d !== item) : [...prev, item]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numericBudget = Number(budget.replace(/[^\d]/g, "")) || 0;
    onSave({
      membersCount: members,
      weeklyBudgetToman: numericBudget,
      dietaryPreferences: preferences,
      dislikedIngredients: dislikes,
      setupCompleted: true,
    });
    onClose();
  };

  const parsedBudgetPreview = Number(budget.replace(/[^\d]/g, "")) || 0;

  return (
    <form onSubmit={handleSave} className="space-y-5">
        {/* Household Members */}
        <div>
          <label className="flex items-center gap-1.5 text-sm font-semibold text-[#18181b] mb-2">
            <Users className="w-4 h-4 text-[#2f6f4e]" />
            <span>تعداد اعضای خانواده</span>
          </label>
          <div className="flex items-center justify-between p-3 rounded-xl border border-[#e7e5e4] bg-[#faf9f6]">
            <span className="text-xs text-[#52525b]">
              مقادیر مواد اولیه هر وعده بر این اساس محاسبه می‌شود
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMembers((m) => Math.max(1, m - 1))}
                aria-label="کاهش تعداد نفرات"
                className="w-8 h-8 rounded-lg border border-[#e7e5e4] bg-white flex items-center justify-center hover:bg-[#f4f2ed] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-12 text-center text-sm font-bold">
                {toPersianDigits(members)} نفر
              </span>
              <button
                type="button"
                onClick={() => setMembers((m) => Math.min(20, m + 1))}
                aria-label="افزایش تعداد نفرات"
                className="w-8 h-8 rounded-lg border border-[#e7e5e4] bg-white flex items-center justify-center hover:bg-[#f4f2ed] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Weekly Budget */}
        <div>
          <label
            htmlFor="weekly-budget-input"
            className="flex items-center gap-1.5 text-sm font-semibold text-[#18181b] mb-2"
          >
            <Wallet className="w-4 h-4 text-[#2f6f4e]" />
            <span>بودجه هفتگی خرید (تومان)</span>
          </label>
          <input
            id="weekly-budget-input"
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={budget}
            onChange={(e) => setBudget(e.target.value.replace(/[^\d]/g, ""))}
            className="w-full h-10 px-3 rounded-xl border border-[#e7e5e4] bg-white text-left font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#2f6f4e]"
            placeholder="3500000"
          />
          <p className="text-xs text-[#71717a] mt-1.5">
            مبلغ انتخابی: {formatToman(parsedBudgetPreview)}
          </p>
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {BUDGET_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setBudget(String(preset))}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  parsedBudgetPreview === preset
                    ? "bg-[#ecf5f0] border-[#2f6f4e] text-[#24583d]"
                    : "bg-white border-[#e7e5e4] text-[#52525b] hover:bg-[#f4f2ed]"
                }`}
              >
                {formatToman(preset)}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Preferences */}
        <div>
          <span className="block text-sm font-semibold text-[#18181b] mb-2">
            ترجیحات غذایی (اختیاری)
          </span>
          <div className="flex flex-wrap gap-2">
            {DIETARY_TAGS.map((tag) => {
              const active = preferences.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => togglePreference(tag)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#2f6f4e] text-white border-[#2f6f4e]"
                      : "bg-white text-[#52525b] border-[#e7e5e4] hover:bg-[#f4f2ed]"
                  }`}
                >
                  {DIETARY_TAG_LABELS_FA[tag]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Disliked Ingredients */}
        <div>
          <span className="block text-sm font-semibold text-[#18181b] mb-2">
            مواد غذایی که ترجیح می‌دهید کمتر استفاده شود (اختیاری)
          </span>
          <div className="flex flex-wrap gap-2">
            {COMMON_DISLIKES.map((item) => {
              const active = dislikes.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleDislike(item)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#fef3c7] text-[#b45309] border-[#fde68a]"
                      : "bg-white text-[#52525b] border-[#e7e5e4] hover:bg-[#f4f2ed]"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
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
              تنظیم گام‌به‌گام
            </button>
            <button
              type="button"
              onClick={() => {
                onResetStarter();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-xs text-[#71717a] hover:text-[#18181b] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>برنامه نمونه</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onClose}>
              انصراف
            </Button>
            <Button type="submit" variant="primary">
              ذخیره تنظیمات
            </Button>
          </div>
        </div>
      </form>
  );
}
