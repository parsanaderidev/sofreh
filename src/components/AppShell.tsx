"use client";

import React from "react";
import { SofrehLogo } from "@/components/brand/SofrehLogo";
import {
  SofrehBasketIcon,
  SofrehBookIcon,
  SofrehCalendarIcon,
  SofrehSlidersIcon,
} from "@/components/ui/SofrehIcons";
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
  Icon: typeof SofrehCalendarIcon;
}[] = [
  { id: "planner", label: "برنامه هفته", Icon: SofrehCalendarIcon },
  { id: "recipes", label: "دستور غذاها", Icon: SofrehBookIcon },
  { id: "groceries", label: "فهرست خرید", Icon: SofrehBasketIcon },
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
              const Icon = item.Icon;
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
                  <Icon
                    size={17}
                    className={isActive ? "text-[#146C70]" : "text-[#8A8E88]"}
                  />
                  <span>{item.label}</span>
                  {item.id === "groceries" && groceryCount > 0 && (
                    <span
                      className={`inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-[6px] text-[11px] font-semibold leading-none tabular-nums ${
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
            <SofrehSlidersIcon size={15} className="text-[#8A8E88]" />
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
            const Icon = item.Icon;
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
                  <Icon
                    size={19}
                    className={isActive ? "text-[#146C70]" : "text-[#8A8E88]"}
                  />
                  {item.id === "groceries" && groceryCount > 0 && (
                    <span className="absolute -top-2 -end-3.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#146C70] text-[#FFFDF9] border-2 border-[#FFFDF9] text-[10px] leading-none tabular-nums">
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
