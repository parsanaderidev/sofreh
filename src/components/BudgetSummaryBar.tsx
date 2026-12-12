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
      aria-label="خلاصه بودجه هفتگی"
      className="border-b border-[#E5DDD0] pb-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
          <div>
            <span className="block text-[11px] font-medium text-[#545B56]">
              برآورد خرید این هفته
            </span>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-lg sm:text-xl font-bold text-[#1C201E] tabular-nums">
                {formatToman(estimatedCostToman)}
              </span>
              <span className="text-[11px] text-[#8A8E88]">
                (تقریبی · {toPersianDigits(plannedMealsCount)} وعده)
              </span>
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-medium text-[#545B56]">
              بودجه هفتگی
            </span>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-base font-semibold text-[#1C201E] tabular-nums">
                {formatToman(weeklyBudgetToman)}
              </span>
              {onEditBudget && (
                <button
                  type="button"
                  onClick={onEditBudget}
                  className="text-[11px] font-medium text-[#146C70] hover:underline cursor-pointer"
                >
                  ویرایش
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="text-start sm:text-end">
          <span
            className={`text-xs font-semibold tabular-nums ${
              isOverBudget ? "text-[#B85A3A]" : "text-[#146C70]"
            }`}
          >
            {isOverBudget
              ? `${formatToman(Math.abs(remainingToman))} بیش از بودجه`
              : `${formatToman(remainingToman)} مانده از بودجه`}
          </span>
        </div>
      </div>

      {/* Minimal 3px hairline progress bar */}
      <div className="mt-3 h-[3px] w-full bg-[#E5DDD0] rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            isOverBudget ? "bg-[#B85A3A]" : "bg-[#146C70]"
          }`}
          style={{ width: `${progressWidth}%` }}
        />
      </div>
    </section>
  );
}
