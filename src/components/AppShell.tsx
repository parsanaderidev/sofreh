"use client";

import React from "react";
import {
  BookOpen,
  CalendarDays,
  ShoppingBasket,
  SlidersHorizontal,
} from "lucide-react";
import { SofrehLogo } from "@/components/brand/SofrehLogo";
import { toPersianDigits } from "@/lib/format";

export type AppTab = "planner" | "recipes" | "groceries";

interface AppShellProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onOpenSettings: () => void;
  membersCount: number;
  groceryCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "planner", label: "برنامه هفته", icon: CalendarDays },
  { id: "recipes", label: "دستور غذاها", icon: BookOpen },
  { id: "groceries", label: "لیست خرید", icon: ShoppingBasket },
];

export function AppShell({
  activeTab,
  onTabChange,
  onOpenSettings,
  membersCount,
  groceryCount,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#faf7f2] text-[#1f1b18]">
      {/* Editorial Top Header */}
      <header className="sticky top-0 z-30 bg-[#fffdf9]/95 backdrop-blur-sm border-b border-[#e4ddd0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <SofrehLogo />

          {/* Desktop Editorial Navigation */}
          <nav
            aria-label="ناوبری اصلی"
            className="hidden md:flex items-center gap-6 h-full"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative h-full inline-flex items-center gap-2 px-1 text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "text-[#1f1b18] font-semibold"
                      : "text-[#5c534a] hover:text-[#1f1b18]"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? "text-[#3e6347]" : "text-[#8c8276]"
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.id === "groceries" && groceryCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11px] font-semibold bg-[#e8f0e8] text-[#315039]">
                      {toPersianDigits(groceryCount)}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-[2px] bg-[#3e6347] rounded-t-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Household Context Action */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 h-9 px-3 rounded-xl border border-[#e4ddd0] bg-[#fffdf9] hover:bg-[#f3ede3] text-xs sm:text-sm font-medium text-[#1f1b18] transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#3e6347]" />
            <span className="hidden sm:inline">تنظیمات سفره</span>
            <span className="text-[#8c8276] text-xs">
              · {toPersianDigits(membersCount)} نفر
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-14">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="ناوبری موبایل"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#fffdf9] border-t border-[#e4ddd0] px-2 py-1.5"
      >
        <div className="grid grid-cols-3 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "text-[#315039] bg-[#e8f0e8]"
                    : "text-[#5c534a] hover:text-[#1f1b18]"
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span>{item.label}</span>
                {item.id === "groceries" && groceryCount > 0 && (
                  <span className="absolute top-1 end-3 min-w-4 h-4 px-1 rounded-full text-[10px] font-semibold bg-[#3e6347] text-[#fffdf9] flex items-center justify-center">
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
