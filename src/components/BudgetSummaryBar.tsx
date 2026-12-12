"use client";

import React from "react";
import type { WeeklyBudgetSummary } from "@/lib/budget";
import { formatToman, toPersianDigits } from "@/lib/format";

interface BudgetSummaryBarProps {
  budgetSummary: WeeklyBudgetSummary;
  onEditBudget?: () => void;
}

export function BudgetSummaryBar({
  budgetSummary,
  onEditBudget,
}: BudgetSummaryBarProps) {
  const {
    weeklyBudgetToman,
    estimatedCostToman,
    remainingToman,
    utilizationPercent,
    isOverBudget,
    plannedMealsCount,
  } = budgetSummary;

  const progressWidth = Math.min(100, Math.max(0, utilizationPercent));

  return (
    <section
      aria-label="تراز بودجه هفتگی"
      className="rounded-[12px] bg-[#FFFDF9] border border-[#E5DDD0] p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <span className="block text-[11px] font-medium text-[#545B56]">
            برآورد هزینهٔ هفته ({toPersianDigits(plannedMealsCount)} وعده)
          </span>
          <div className="mt-0.5 text-lg sm:text-[22px] font-bold text-[#1C201E] tabular-nums whitespace-nowrap">
            {formatToman(estimatedCostToman)}
          </div>
        </div>

        <span
          className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-[6px] text-[11px] font-semibold tabular-nums ${
            isOverBudget
              ? "bg-[#F7ECE7] text-[#B85A3A]"
              : "bg-[#E7F2F2] text-[#0F5558]"
          }`}
        >
          {isOverBudget
            ? `${formatToman(Math.abs(remainingToman))} مازاد`
            : `${formatToman(remainingToman)} مانده`}
        </span>
      </div>

      {/* Progress Track */}
      <div className="mt-3.5 h-1.5 w-full bg-[#F2ECE1] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isOverBudget ? "bg-[#B85A3A]" : "bg-[#146C70]"
          }`}
          style={{ width: `${progressWidth}%` }}
        />
      </div>

      <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#545B56]">
        <span className="tabular-nums">
          سقف بودجه:{" "}
          <strong className="text-[#1C201E] font-semibold">
            {formatToman(weeklyBudgetToman)}
          </strong>
        </span>
        {onEditBudget && (
          <button
            type="button"
            onClick={onEditBudget}
            className="font-semibold text-[#146C70] hover:underline cursor-pointer"
          >
            تنظیم بودجه
          </button>
        )}
      </div>
    </section>
  );
}
