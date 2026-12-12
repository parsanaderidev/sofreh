"use client";

import React from "react";
import {
  BookOpen,
  CalendarDays,
  ShoppingBasket,
  SlidersHorizontal,
} from "lucide-react";
import { SofrehLogo } from "@/components/brand/SofrehLogo";
import { AppIcon } from "@/components/ui/AppIcon";
import type { WeeklyBudgetSummary } from "@/lib/budget";
import { toPersianDigits } from "@/lib/format";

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
  icon: typeof CalendarDays;
}[] = [
  { id: "planner", label: "برنامه هفته", icon: CalendarDays },
  { id: "recipes", label: "دستور غذاها", icon: BookOpen },
  { id: "groceries", label: "فهرست خرید", icon: ShoppingBasket },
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
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F6F0] text-[#1C201E]">
      {/* Editorial Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F9F6F0]/92 backdrop-blur-md border-b border-[#E5DDD0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Lockup */}
          <button
            type="button"
            onClick={() => onTabChange("planner")}
            className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146C70] rounded-[8px]"
            aria-label="سفره — صفحه اصلی"
          >
            <SofrehLogo size={28} showWordmark showTagline={false} />
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="ناوبری اصلی"
            className="hidden md:flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative flex items-center gap-2 px-3.5 py-2 rounded-[10px] text-[13px] transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#E7F2F2] text-[#0F5558] font-semibold"
                      : "text-[#545B56] hover:text-[#1C201E] hover:bg-[#F2ECE1]/70 font-medium"
                  }`}
                >
                  <AppIcon
                    icon={item.icon}
                    size="sm"
                    className={isActive ? "text-[#146C70]" : "text-[#8A8E88]"}
                  />
                  <span>{item.label}</span>
                  {item.id === "groceries" && groceryCount > 0 && (
                    <span
                      className={`text-[11px] tabular-nums px-1.5 py-0.2 rounded-[5px] ${
                        isActive
                          ? "bg-[#146C70] text-[#FFFDF9]"
                          : "bg-[#F2ECE1] text-[#545B56]"
                      }`}
                    >
                      {toPersianDigits(groceryCount)}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Household & Budget Trigger */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 h-9 px-3 rounded-[10px] bg-[#FFFDF9] border border-[#E5DDD0] hover:border-[#D4C9B6] hover:bg-[#F2ECE1]/60 transition-colors text-xs text-[#1C201E] cursor-pointer"
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                budgetSummary.isOverBudget ? "bg-[#B85A3A]" : "bg-[#146C70]"
              }`}
            />
            <span className="font-medium tabular-nums">
              {toPersianDigits(membersCount)} نفر
            </span>
            <span className="hidden sm:inline text-[#D4C9B6]" aria-hidden="true">
              |
            </span>
            <span className="hidden sm:inline text-[#545B56]">تنظیمات سفره</span>
            <AppIcon
              icon={SlidersHorizontal}
              size="xs"
              className="text-[#8A8E88]"
            />
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 md:pb-14">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="ناوبری موبایل"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFDF9]/95 backdrop-blur-md border-t border-[#E5DDD0]"
      >
        <div className="grid grid-cols-3 h-16 px-2">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] transition-colors cursor-pointer ${
                  isActive
                    ? "text-[#146C70] font-semibold"
                    : "text-[#545B56] font-medium"
                }`}
              >
                <div className="relative">
                  <AppIcon
                    icon={item.icon}
                    size="md"
                    className={isActive ? "text-[#146C70]" : "text-[#8A8E88]"}
                  />
                  {item.id === "groceries" && groceryCount > 0 && (
                    <span className="absolute -top-1.5 -end-2.5 min-w-[16px] h-4 px-1 rounded-[5px] bg-[#146C70] text-[#FFFDF9] text-[10px] leading-4 text-center tabular-nums">
                      {toPersianDigits(groceryCount)}
                    </span>
                  )}
                </div>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
