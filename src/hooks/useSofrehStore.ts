"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import { RECIPE_MAP, RECIPES } from "@/data/recipes";
import { calculateWeeklySummary } from "@/lib/budget";
import { aggregateWeeklyGroceries } from "@/lib/grocery";
import {
  recommendWeeklyPlan,
  type RecommendationDiagnostics,
} from "@/lib/recommender";
import {
  createStarterState,
  localStorageSofrehAdapter,
} from "@/lib/storage";
import type {
  HouseholdSettings,
  ManualGroceryItem,
  MealSlot,
  SofrehPersistedState,
  WeekdayId,
} from "@/lib/types";
import { EMPTY_WEEKLY_PLAN } from "@/lib/types";

export function useSofrehStore() {
  const [state, setState] = useState<SofrehPersistedState>(() =>
    createStarterState()
  );
  const [hydrated, setHydrated] = useState(false);
  const [lastDiagnostics, setLastDiagnostics] =
    useState<RecommendationDiagnostics | null>(null);

  useEffect(() => {
    let active = true;
    localStorageSofrehAdapter.loadState().then((loaded) => {
      if (!active) return;
      if (loaded) {
        setState(loaded);
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void localStorageSofrehAdapter.saveState(state);
  }, [state, hydrated]);

  const aggregatedGroceries = useMemo(
    () =>
      aggregateWeeklyGroceries(
        state.weeklyPlan,
        state.household,
        state.grocery,
        RECIPE_MAP,
        INGREDIENT_CATALOG_MAP
      ),
    [state.weeklyPlan, state.household, state.grocery]
  );

  const budgetSummary = useMemo(
    () =>
      calculateWeeklySummary(
        state.weeklyPlan,
        state.household,
        aggregatedGroceries
      ),
    [state.weeklyPlan, state.household, aggregatedGroceries]
  );

  const updateHousehold = useCallback((patch: Partial<HouseholdSettings>) => {
    setState((prev) => ({
      ...prev,
      household: {
        ...prev.household,
        ...patch,
        membersCount:
          patch.membersCount !== undefined
            ? Math.min(20, Math.max(1, Math.round(patch.membersCount)))
            : prev.household.membersCount,
        weeklyBudgetToman:
          patch.weeklyBudgetToman !== undefined
            ? Math.max(0, Math.round(patch.weeklyBudgetToman))
            : prev.household.weeklyBudgetToman,
      },
    }));
  }, []);

  const assignMeal = useCallback(
    (
      day: WeekdayId,
      slot: MealSlot,
      recipeId: string,
      servingsOverride?: number
    ) => {
      setState((prev) => ({
        ...prev,
        weeklyPlan: {
          ...prev.weeklyPlan,
          [day]: {
            ...prev.weeklyPlan[day],
            [slot]: {
              recipeId,
              ...(servingsOverride !== undefined ? { servingsOverride } : {}),
            },
          },
        },
      }));
    },
    []
  );

  const updateMealServings = useCallback(
    (day: WeekdayId, slot: MealSlot, servings: number) => {
      const clamped = Math.min(20, Math.max(1, Math.round(servings)));
      setState((prev) => {
        const existing = prev.weeklyPlan[day]?.[slot];
        if (!existing) return prev;
        return {
          ...prev,
          weeklyPlan: {
            ...prev.weeklyPlan,
            [day]: {
              ...prev.weeklyPlan[day],
              [slot]: {
                ...existing,
                servingsOverride: clamped,
              },
            },
          },
        };
      });
    },
    []
  );

  const removeMeal = useCallback((day: WeekdayId, slot: MealSlot) => {
    setState((prev) => {
      const nextDay = { ...prev.weeklyPlan[day] };
      delete nextDay[slot];
      return {
        ...prev,
        weeklyPlan: {
          ...prev.weeklyPlan,
          [day]: nextDay,
        },
      };
    });
  }, []);

  const clearWeekPlan = useCallback(() => {
    setState((prev) => ({
      ...prev,
      weeklyPlan: {
        ...EMPTY_WEEKLY_PLAN,
      },
    }));
  }, []);

  const toggleGroceryItem = useCallback((itemKey: string) => {
    setState((prev) => {
      const exists = prev.grocery.checkedItemIds.includes(itemKey);
      const nextChecked = exists
        ? prev.grocery.checkedItemIds.filter((id) => id !== itemKey)
        : [...prev.grocery.checkedItemIds, itemKey];
      return {
        ...prev,
        grocery: {
          ...prev.grocery,
          checkedItemIds: nextChecked,
        },
      };
    });
  }, []);

  const addManualGroceryItem = useCallback(
    (item: Omit<ManualGroceryItem, "id">) => {
      const newItem: ManualGroceryItem = {
        ...item,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      };
      setState((prev) => ({
        ...prev,
        grocery: {
          ...prev.grocery,
          manualItems: [...prev.grocery.manualItems, newItem],
        },
      }));
    },
    []
  );

  const removeManualGroceryItem = useCallback((manualId: string) => {
    setState((prev) => ({
      ...prev,
      grocery: {
        ...prev.grocery,
        manualItems: prev.grocery.manualItems.filter((m) => m.id !== manualId),
        checkedItemIds: prev.grocery.checkedItemIds.filter(
          (id) => id !== `manual:${manualId}`
        ),
      },
    }));
  }, []);

  const updateIngredientPrice = useCallback(
    (ingredientId: string, pricePerUnitToman: number) => {
      const clean = Math.max(0, Math.round(pricePerUnitToman));
      setState((prev) => ({
        ...prev,
        grocery: {
          ...prev.grocery,
          customPricesToman: {
            ...prev.grocery.customPricesToman,
            [ingredientId]: clean,
          },
        },
      }));
    },
    []
  );

  const resetToStarter = useCallback(() => {
    const starter = createStarterState();
    starter.household.setupCompleted = true;
    setState(starter);
  }, []);

  const completeOnboarding = useCallback((settings: HouseholdSettings) => {
    const cleanHousehold: HouseholdSettings = {
      ...settings,
      membersCount: Math.min(20, Math.max(1, Math.round(settings.membersCount))),
      weeklyBudgetToman: Math.max(0, Math.round(settings.weeklyBudgetToman)),
      setupCompleted: true,
    };
    const result = recommendWeeklyPlan(
      cleanHousehold,
      RECIPES,
      INGREDIENT_CATALOG_MAP
    );
    setLastDiagnostics(result.diagnostics);
    setState((prev) => ({
      ...prev,
      household: cleanHousehold,
      weeklyPlan: result.plan,
    }));
  }, []);

  const regeneratePlan = useCallback(() => {
    setState((prev) => {
      const result = recommendWeeklyPlan(
        prev.household,
        RECIPES,
        INGREDIENT_CATALOG_MAP
      );
      setLastDiagnostics(result.diagnostics);
      return {
        ...prev,
        weeklyPlan: result.plan,
      };
    });
  }, []);

  return {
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
  };
}
