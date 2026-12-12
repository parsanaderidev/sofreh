"use client";

import React, { useState } from "react";
import { AppShell, type AppTab } from "@/components/AppShell";
import { BudgetSummaryBar } from "@/components/BudgetSummaryBar";
import { GroceryListView } from "@/components/GroceryListView";
import { GuidedSetupFlow } from "@/components/GuidedSetupFlow";
import { HouseholdSetupModal } from "@/components/HouseholdSetupModal";
import { RecipeDetailModal } from "@/components/RecipeDetailModal";
import { RecipesView } from "@/components/RecipesView";
import { ToastProvider, useToast } from "@/components/ui/Toast";
import { WeeklyPlannerView } from "@/components/WeeklyPlannerView";
import { useSofrehStore } from "@/hooks/useSofrehStore";
import type { Recipe } from "@/lib/types";

function SofrehAppContent() {
  const {
    state,
    hydrated,
    lastDiagnostics,
    aggregatedGroceries,
    budgetSummary,
    updateHousehold,
    assignMeal,
    updateMealServings,
    removeMeal,
    clearWeekPlan,
    toggleGroceryItem,
    addManualGroceryItem,
    removeManualGroceryItem,
    updateIngredientPrice,
    resetToStarter,
    completeOnboarding,
    regeneratePlan,
  } = useSofrehStore();

  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<AppTab>("planner");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [detailRecipe, setDetailRecipe] = useState<Recipe | null>(null);

  if (hydrated && !state.household.setupCompleted) {
    return (
      <GuidedSetupFlow
        initialHousehold={state.household}
        onComplete={(settings) => {
          completeOnboarding(settings);
          showToast("برنامه هفته بر اساس اطلاعات شما ساخته شد");
        }}
        onSkip={() => {
          updateHousehold({ setupCompleted: true });
        }}
      />
    );
  }

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onOpenSettings={() => setSettingsOpen(true)}
      membersCount={state.household.membersCount}
      groceryCount={aggregatedGroceries.length}
    >
      {activeTab !== "recipes" && (
        <BudgetSummaryBar
          summary={budgetSummary}
          onEditBudget={() => setSettingsOpen(true)}
        />
      )}

      {activeTab === "planner" && (
        <WeeklyPlannerView
          weeklyPlan={state.weeklyPlan}
          household={state.household}
          customPricesToman={state.grocery.customPricesToman}
          diagnostics={lastDiagnostics}
          onAssignMeal={(day, slot, recipeId, servingsOverride) => {
            assignMeal(day, slot, recipeId, servingsOverride);
            showToast("غذا در برنامه هفته ثبت شد");
          }}
          onUpdateServings={updateMealServings}
          onRemoveMeal={(day, slot, previousMeal) => {
            removeMeal(day, slot);
            showToast("وعده از برنامه حذف شد", "info", {
              label: "بازگردانی",
              onClick: () =>
                assignMeal(
                  day,
                  slot,
                  previousMeal.recipeId,
                  previousMeal.servingsOverride
                ),
            });
          }}
          onClearWeek={() => {
            clearWeekPlan();
            showToast("برنامه هفته پاک شد", "info");
          }}
          onRegeneratePlan={() => {
            regeneratePlan();
            showToast("برنامه هفته بر اساس تنظیمات شما چیده شد");
          }}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenRecipeDetail={(recipe) => setDetailRecipe(recipe)}
          onGoToRecipes={() => setActiveTab("recipes")}
        />
      )}

      {activeTab === "recipes" && (
        <RecipesView
          household={state.household}
          customPricesToman={state.grocery.customPricesToman}
          onSelectRecipe={(recipe) => setDetailRecipe(recipe)}
        />
      )}

      {activeTab === "groceries" && (
        <GroceryListView
          items={aggregatedGroceries}
          pantryStaples={state.household.pantryStaples}
          customPricesToman={state.grocery.customPricesToman}
          onToggleItem={toggleGroceryItem}
          onAddManualItem={(item) => {
            addManualGroceryItem(item);
            showToast("به لیست خرید اضافه شد");
          }}
          onRemoveManualItem={(id) => {
            removeManualGroceryItem(id);
            showToast("از لیست خرید حذف شد", "info");
          }}
          onUpdateIngredientPrice={(id, price) => {
            updateIngredientPrice(id, price);
            showToast("قیمت واحد به‌روزرسانی شد");
          }}
          onGoToPlanner={() => setActiveTab("planner")}
        />
      )}

      <HouseholdSetupModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        household={state.household}
        onSave={(patch) => {
          updateHousehold(patch);
          showToast("تنظیمات خانواده ذخیره شد");
        }}
        onRegeneratePlan={() => {
          regeneratePlan();
          showToast("برنامه هفته با تنظیمات جدید بازسازی شد");
        }}
        onResetStarter={() => {
          resetToStarter();
          showToast("برنامه نمونه بازیابی شد", "info");
        }}
      />

      <RecipeDetailModal
        recipe={detailRecipe}
        onClose={() => setDetailRecipe(null)}
        household={state.household}
        weeklyPlan={state.weeklyPlan}
        customPricesToman={state.grocery.customPricesToman}
        onAddToPlan={(day, slot, recipeId, servings) => {
          assignMeal(day, slot, recipeId, servings);
          showToast("غذا به برنامه هفته اضافه شد");
        }}
      />
    </AppShell>
  );
}

export default function HomePage() {
  return (
    <ToastProvider>
      <SofrehAppContent />
    </ToastProvider>
  );
}
