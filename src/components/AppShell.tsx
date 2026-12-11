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
  { id: "planner", label: "برنامه غذایی", icon: CalendarDays },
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
    <div className="min-h-screen flex flex-col bg-[#fafaf8] text-[#1c1d1b]">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#ecebe6]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
          <SofrehLogo />

          {/* Desktop Navigation */}
          <nav
            aria-label="ناوبری اصلی"
            className="hidden md:flex items-center gap-1 bg-[#f3f3ef] p-1 rounded-xl border border-[#ecebe6]"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-white text-[#1c1d1b] border border-[#ecebe6]"
                      : "text-[#62645c] hover:text-[#1c1d1b] border border-transparent"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? "text-[#6da338]" : "text-[#84867e]"
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.id === "groceries" && groceryCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11px] font-semibold bg-[#f1f7eb] text-[#456b20]">
                      {toPersianDigits(groceryCount)}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Household Settings Trigger */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 h-9 px-3 rounded-xl border border-[#ecebe6] bg-white hover:bg-[#f3f3ef] text-xs sm:text-sm font-medium text-[#1c1d1b] transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#6da338]" />
            <span className="hidden sm:inline">تنظیمات خانواده</span>
            <span className="text-[#84867e] text-xs">
              ({toPersianDigits(membersCount)} نفر)
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="ناوبری موبایل"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#ecebe6] px-2 py-1.5"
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
                    ? "text-[#456b20] bg-[#f1f7eb]"
                    : "text-[#62645c] hover:text-[#1c1d1b]"
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span>{item.label}</span>
                {item.id === "groceries" && groceryCount > 0 && (
                  <span className="absolute top-1 left-4 min-w-4 h-4 px-1 rounded-full text-[10px] font-semibold bg-[#6da338] text-white flex items-center justify-center">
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
