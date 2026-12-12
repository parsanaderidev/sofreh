"use client";

import React from "react";
import { Pencil } from "lucide-react";
import type { WeeklyBudgetSummary } from "@/lib/budget";
import { formatToman, toPersianDigits } from "@/lib/format";

interface BudgetSummaryBarProps {
  summary: WeeklyBudgetSummary;
  onEditBudget: () => void;
}

export function BudgetSummaryBar({
  summary,
  onEditBudget,
}: BudgetSummaryBarProps) {
  const clampedPercent = Math.min(100, Math.max(0, summary.utilizationPercent));

  return (
    <section
      aria-label="خلاصه بودجه هفتگی"
      className="bg-white border border-[#ecebe6] rounded-2xl px-4 py-3.5 mb-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#62645c]">برآورد خرید:</span>
            <span className="text-sm sm:text-base font-bold text-[#1c1d1b]">
              {formatToman(summary.estimatedCostToman)}
            </span>
            <span className="text-xs text-[#84867e]">
              از {formatToman(summary.weeklyBudgetToman)}
            </span>
            <button
              type="button"
              onClick={onEditBudget}
              aria-label="ویرایش بودجه هفتگی"
              className="p-1 rounded-lg text-[#84867e] hover:text-[#5b8c2c] hover:bg-[#f3f3ef] transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-xs">
            <span className="text-[#62645c]">
              {summary.isOverBudget ? "مازاد بر بودجه: " : "مانده بودجه: "}
            </span>
            <span
              className={`font-semibold ${
                summary.isOverBudget ? "text-[#b45309]" : "text-[#5b8c2c]"
              }`}
            >
              {formatToman(Math.abs(summary.remainingToman))}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:w-64 shrink-0">
          <div className="flex-1 h-1.5 rounded-full bg-[#f3f3ef] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                summary.isOverBudget ? "bg-[#d97706]" : "bg-[#6da338]"
              }`}
              style={{ width: `${clampedPercent}%` }}
            />
          </div>
          <span
            className={`text-xs font-medium whitespace-nowrap ${
              summary.isOverBudget ? "text-[#b45309]" : "text-[#62645c]"
            }`}
          >
            {toPersianDigits(summary.utilizationPercent)}٪ ·{" "}
            {toPersianDigits(summary.plannedMealsCount)} وعده
          </span>
        </div>
      </div>
    </section>
  );
}
