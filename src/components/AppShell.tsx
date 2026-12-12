"use client";

import React from "react";
import {
  BookOpen,
  CalendarDays,
  ShoppingBasket,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";
import { SofrehLogo } from "@/components/brand/SofrehLogo";
import { AppIcon } from "@/components/ui/AppIcon";
import type { WeeklyBudgetSummary } from "@/lib/budget";
import { formatToman, toPersianDigits } from "@/lib/format";

export type AppTab = "planner" | "recipes" | "groceries";

interface AppShellProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onOpenSettings: () => void;
  membersCount: number;
  groceryCount: number;
  budgetSummary: WeeklyBudgetSummary;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  subtitle: string;
  icon: LucideIcon;
}[] = [
  {
    id: "planner",
    label: "برنامه هفته",
    subtitle: "چیدمان روزانه",
    icon: CalendarDays,
  },
  {
    id: "recipes",
    label: "دستور غذاها",
    subtitle: "۳۰ غذای خانگی",
    icon: BookOpen,
  },
  {
    id: "groceries",
    label: "لیست خرید",
    subtitle: "سبد و بازارچه",
    icon: ShoppingBasket,
  },
];

export function AppShell({
  activeTab,
  onTabChange,
  onOpenSettings,
  membersCount,
  groceryCount,
  budgetSummary,
  children,
}: AppShellProps) {
  const clampedPercent = Math.min(
    100,
    Math.max(0, budgetSummary.utilizationPercent)
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#fbf8f3] text-[#1d1b19]">
      {/* Desktop Warm-Sand RTL Editorial Rail */}
      <aside
        aria-label="منوی اصلی"
        className="hidden lg:flex lg:w-68 lg:shrink-0 lg:flex-col lg:justify-between lg:sticky lg:top-0 lg:h-screen bg-[#f3ede2] border-e border-[#e5ddd0] p-5"
      >
        <div className="space-y-8">
          <div className="px-1">
            <SofrehLogo />
            <p className="text-xs text-[#635b52] mt-2">
              برنامه‌ریزی غذای خانواده، متناسب با بودجه
            </p>
          </div>

          <nav aria-label="بخش‌های برنامه" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-right transition-colors cursor-pointer ${
                    isActive
                      ? "bg-white text-[#1d1b19] border border-[#e5ddd0]"
                      : "text-[#635b52] hover:bg-[#fbf8f3]/70 hover:text-[#1d1b19] border border-transparent"
                  }`}
                >
                  {isActive && (
                    <span className="absolute start-0 top-2.5 bottom-2.5 w-[3px] rounded-e-full bg-[#146c70]" />
                  )}
                  <div className="flex items-center gap-3 min-w-0">
                    <AppIcon
                      icon={item.icon}
                      size="md"
                      className={
                        isActive ? "text-[#146c70]" : "text-[#91877c]"
                      }
                    />
                    <div className="min-w-0">
                      <span className="text-sm font-semibold block leading-tight">
                        {item.label}
                      </span>
                      <span className="text-[11px] text-[#91877c] block mt-0.5">
                        {item.subtitle}
                      </span>
                    </div>
                  </div>
                  {item.id === "groceries" && groceryCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-md text-[11px] font-semibold bg-[#e6f2f2] text-[#0f5558]">
                      {toPersianDigits(groceryCount)}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Integrated Family & Budget Summary Card */}
        <div className="bg-white border border-[#e5ddd0] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#1d1b19]">
              سفرهٔ {toPersianDigits(membersCount)} نفره
            </span>
            <span
              className={`font-semibold ${
                budgetSummary.isOverBudget
                  ? "text-[#b85a3a]"
                  : "text-[#146c70]"
              }`}
            >
              {toPersianDigits(budgetSummary.utilizationPercent)}٪ بودجه
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-[#f3ede2] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                budgetSummary.isOverBudget ? "bg-[#b85a3a]" : "bg-[#146c70]"
              }`}
              style={{ width: `${clampedPercent}%` }}
            />
          </div>

          <div className="text-[11px] text-[#635b52] flex items-center justify-between">
            <span>برآورد خرید:</span>
            <strong className="text-[#1d1b19]">
              {formatToman(budgetSummary.estimatedCostToman)}
            </strong>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full h-8 rounded-lg border border-[#e5ddd0] bg-[#fbf8f3] hover:bg-[#e6f2f2] hover:border-[#146c70]/30 text-xs font-medium text-[#1d1b19] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <AppIcon
              icon={SlidersHorizontal}
              size="sm"
              className="text-[#146c70]"
            />
            <span>تنظیمات سفره و بودجه</span>
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Minimal Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#e5ddd0]">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <SofrehLogo />
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 h-8 px-3 rounded-lg border border-[#e5ddd0] bg-[#fbf8f3] hover:bg-[#f3ede2] text-xs font-medium text-[#1d1b19] transition-colors cursor-pointer"
          >
            <AppIcon
              icon={SlidersHorizontal}
              size="sm"
              className="text-[#146c70]"
            />
            <span>تنظیمات · {toPersianDigits(membersCount)} نفر</span>
          </button>
        </div>
      </header>

      {/* Main Editorial Workspace */}
      <main className="flex-1 min-w-0 max-w-5xl w-full mx-auto px-4 sm:px-8 pt-6 sm:pt-8 pb-24 lg:pb-12">
        {children}
      </main>

      {/* Mobile / Tablet Bottom Navigation */}
      <nav
        aria-label="منوی پایین صفحه"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#e5ddd0] px-2 py-1.5"
      >
        <div className="grid grid-cols-3 gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "text-[#0f5558] bg-[#e6f2f2]"
                    : "text-[#635b52] hover:text-[#1d1b19]"
                }`}
              >
                <AppIcon icon={item.icon} size="lg" className="mb-0.5" />
                <span>{item.label}</span>
                {item.id === "groceries" && groceryCount > 0 && (
                  <span className="absolute top-1 end-3 min-w-4 h-4 px-1 rounded-md text-[10px] font-semibold bg-[#146c70] text-white flex items-center justify-center">
                    {toPersianDigits(groceryCount)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
