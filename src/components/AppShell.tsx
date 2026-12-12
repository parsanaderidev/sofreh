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
      {/* Architectural Turquoise Top Accent + Editorial Header */}
      <header className="sticky top-0 z-30 border-t-[3px] border-t-[#146C70] bg-[#F9F6F0]/94 backdrop-blur-md border-b border-[#E5DDD0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Lockup */}
          <button
            type="button"
            onClick={() => onTabChange("planner")}
            className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146C70] rounded-[8px]"
            aria-label="سفره — صفحه اصلی"
          >
            <SofrehLogo size={29} showWordmark showTagline={false} />
          </button>

          {/* Desktop Navigation with Geometric Active Marker */}
          <nav
            aria-label="ناوبری اصلی"
            className="hidden md:flex items-center gap-2 h-full"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative h-full flex items-center gap-2 px-3.5 text-[13px] transition-colors cursor-pointer ${
                    isActive
                      ? "text-[#146C70] font-bold"
                      : "text-[#545B56] hover:text-[#1C201E] font-medium"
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
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-3 h-[2.5px] bg-[#146C70] rounded-t-full flex justify-center"
                    >
                      <span className="w-1.5 h-1.5 rotate-45 bg-[#B85A3A] -mt-[2px]" />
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
            className="inline-flex items-center gap-2 h-9 px-3 rounded-[10px] bg-[#FFFDF9] border border-[#E5DDD0] hover:border-[#146C70]/50 hover:bg-[#F2ECE1]/60 transition-colors text-xs text-[#1C201E] cursor-pointer"
          >
            <span
              className={`w-2 h-2 rotate-45 shrink-0 ${
                budgetSummary.isOverBudget ? "bg-[#B85A3A]" : "bg-[#146C70]"
              }`}
            />
            <span className="font-semibold tabular-nums">
              {toPersianDigits(membersCount)} نفر
            </span>
            <span
              className="hidden sm:inline text-[#D4C9B6]"
              aria-hidden="true"
            >
              |
            </span>
            <span className="hidden sm:inline text-[#545B56]">
              تنظیمات سفره
            </span>
            <AppIcon
              icon={SlidersHorizontal}
              size="xs"
              className="text-[#8A8E88]"
            />
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 md:pb-16">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="ناوبری موبایل"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFDF9]/96 backdrop-blur-md border-t border-[#E5DDD0]"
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
                className={`relative flex flex-col items-center justify-center gap-1 text-[11px] transition-colors cursor-pointer ${
                  isActive
                    ? "text-[#146C70] font-bold"
                    : "text-[#545B56] font-medium"
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 w-8 h-[2.5px] bg-[#146C70] rounded-b-full"
                  />
                )}
                <div className="relative">
                  <AppIcon
                    icon={item.icon}
                    size="md"
                    className={isActive ? "text-[#146C70]" : "text-[#8A8E88]"}
                  />
                  {item.id === "groceries" && groceryCount > 0 && (
                    <span className="absolute -top-2 -end-3.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#146C70] text-[#FFFDF9] border-2 border-[#FFFDF9] text-[10px] leading-[14px] text-center tabular-nums">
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
