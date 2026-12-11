import type {
  AllergenId,
  CookingDifficulty,
  CuisineTag,
  DietaryPattern,
  EquipmentId,
  HouseholdSettings,
  MealSlot,
  SofrehPersistedState,
  SofrehStorageAdapter,
  WeeklyPlan,
} from "./types";
import {
  computeEffectiveMembers,
  DEFAULT_HOUSEHOLD_SETTINGS,
  EMPTY_WEEKLY_PLAN,
  MEAL_SLOT_ORDER,
  WEEKDAY_ORDER,
} from "./types";

export const STORAGE_KEY = "sofreh:state:v1";
export const CURRENT_SCHEMA_VERSION = 1;

function cloneEmptyPlan(): WeeklyPlan {
  return {
    shanbeh: {},
    yekshanbeh: {},
    doshanbeh: {},
    seshanbeh: {},
    chaharshanbeh: {},
    panjshanbeh: {},
    jomeh: {},
  };
}

/**
 * Sensible starter meal plan so a first-time user immediately sees
 * how Sofreh works without staring at an empty grid.
 */
export function createStarterState(): SofrehPersistedState {
  const starterPlan = cloneEmptyPlan();
  starterPlan.shanbeh = {
    breakfast: { recipeId: "omelet-gojeh" },
    lunch: { recipeId: "ghormeh-sabzi" },
    dinner: { recipeId: "kuku-sabzi" },
  };
  starterPlan.yekshanbeh = {
    breakfast: { recipeId: "nan-panir-gerdu" },
    lunch: { recipeId: "zereshk-polo-morgh" },
    dinner: { recipeId: "adasi" },
  };
  starterPlan.doshanbeh = {
    lunch: { recipeId: "adas-polo" },
    dinner: { recipeId: "kashke-bademjan" },
  };
  starterPlan.seshanbeh = {
    breakfast: { recipeId: "nimroo-sabzi" },
    lunch: { recipeId: "gheymeh" },
    dinner: { recipeId: "soup-jo" },
  };
  starterPlan.chaharshanbeh = {
    lunch: { recipeId: "lubia-polo" },
    dinner: { recipeId: "mirza-ghasemi" },
  };

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    household: { ...DEFAULT_HOUSEHOLD_SETTINGS },
    weeklyPlan: starterPlan,
    grocery: {
      checkedItemIds: [],
      manualItems: [],
      customPricesToman: {},
    },
  };
}

function sanitizeHousehold(raw: unknown): HouseholdSettings {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_HOUSEHOLD_SETTINGS };
  }
  const obj = raw as Record<string, unknown>;
  const adultsCount =
    typeof obj.adultsCount === "number" && Number.isFinite(obj.adultsCount)
      ? Math.min(15, Math.max(1, Math.round(obj.adultsCount)))
      : DEFAULT_HOUSEHOLD_SETTINGS.adultsCount;
  const childrenCount =
    typeof obj.childrenCount === "number" && Number.isFinite(obj.childrenCount)
      ? Math.min(15, Math.max(0, Math.round(obj.childrenCount)))
      : DEFAULT_HOUSEHOLD_SETTINGS.childrenCount;
  const membersCount =
    typeof obj.membersCount === "number" && Number.isFinite(obj.membersCount)
      ? Math.min(20, Math.max(1, Math.round(obj.membersCount)))
      : computeEffectiveMembers(adultsCount, childrenCount);

  const weeklyBudgetToman =
    typeof obj.weeklyBudgetToman === "number" &&
    Number.isFinite(obj.weeklyBudgetToman) &&
    obj.weeklyBudgetToman >= 0
      ? Math.round(obj.weeklyBudgetToman)
      : DEFAULT_HOUSEHOLD_SETTINGS.weeklyBudgetToman;

  const preferredSlots = Array.isArray(obj.preferredSlots)
    ? obj.preferredSlots.filter((x): x is MealSlot =>
        MEAL_SLOT_ORDER.includes(x as MealSlot)
      )
    : DEFAULT_HOUSEHOLD_SETTINGS.preferredSlots;

  const planningDays = Array.isArray(obj.planningDays)
    ? obj.planningDays.filter((x): x is HouseholdSettings["planningDays"][number] =>
        WEEKDAY_ORDER.includes(x as HouseholdSettings["planningDays"][number])
      )
    : DEFAULT_HOUSEHOLD_SETTINGS.planningDays;

  const cookingDays = Array.isArray(obj.cookingDays)
    ? obj.cookingDays.filter((x): x is HouseholdSettings["cookingDays"][number] =>
        WEEKDAY_ORDER.includes(x as HouseholdSettings["cookingDays"][number])
      )
    : DEFAULT_HOUSEHOLD_SETTINGS.cookingDays;

  const cuisinePreferences = Array.isArray(obj.cuisinePreferences)
    ? obj.cuisinePreferences.filter((x): x is CuisineTag => typeof x === "string")
    : DEFAULT_HOUSEHOLD_SETTINGS.cuisinePreferences;

  const dietaryPattern: DietaryPattern =
    typeof obj.dietaryPattern === "string"
      ? (obj.dietaryPattern as DietaryPattern)
      : DEFAULT_HOUSEHOLD_SETTINGS.dietaryPattern;

  const allergies = Array.isArray(obj.allergies)
    ? obj.allergies.filter((x): x is AllergenId => typeof x === "string")
    : [];

  const dislikedIngredientIds = Array.isArray(obj.dislikedIngredientIds)
    ? obj.dislikedIngredientIds.filter((x): x is string => typeof x === "string")
    : [];

  const equipment = Array.isArray(obj.equipment)
    ? obj.equipment.filter((x): x is EquipmentId => typeof x === "string")
    : DEFAULT_HOUSEHOLD_SETTINGS.equipment;

  const maxCookTimeMinutes =
    typeof obj.maxCookTimeMinutes === "number" &&
    Number.isFinite(obj.maxCookTimeMinutes) &&
    obj.maxCookTimeMinutes > 0
      ? Math.round(obj.maxCookTimeMinutes)
      : null;

  const preferredDifficulty: CookingDifficulty | "any" =
    obj.preferredDifficulty === "easy" ||
    obj.preferredDifficulty === "moderate" ||
    obj.preferredDifficulty === "elaborate"
      ? obj.preferredDifficulty
      : "any";

  const pantryStaples = Array.isArray(obj.pantryStaples)
    ? obj.pantryStaples.filter((x): x is string => typeof x === "string")
    : DEFAULT_HOUSEHOLD_SETTINGS.pantryStaples;

  return {
    adultsCount,
    childrenCount,
    membersCount,
    weeklyBudgetToman,
    preferredSlots:
      preferredSlots.length > 0
        ? preferredSlots
        : DEFAULT_HOUSEHOLD_SETTINGS.preferredSlots,
    planningDays:
      planningDays.length > 0
        ? planningDays
        : DEFAULT_HOUSEHOLD_SETTINGS.planningDays,
    cookingDays:
      cookingDays.length > 0
        ? cookingDays
        : DEFAULT_HOUSEHOLD_SETTINGS.cookingDays,
    cuisinePreferences,
    dietaryPattern,
    allergies,
    dislikedIngredientIds,
    equipment:
      equipment.length > 0 ? equipment : DEFAULT_HOUSEHOLD_SETTINGS.equipment,
    maxCookTimeMinutes,
    preferredDifficulty,
    preferBatchCooking: Boolean(obj.preferBatchCooking),
    pantryStaples,
    setupCompleted: Boolean(obj.setupCompleted),
  };
}

function sanitizeWeeklyPlan(raw: unknown): WeeklyPlan {
  const plan = cloneEmptyPlan();
  if (!raw || typeof raw !== "object") return plan;
  const obj = raw as Record<string, unknown>;

  for (const day of WEEKDAY_ORDER) {
    const rawDay = obj[day];
    if (!rawDay || typeof rawDay !== "object") continue;
    const dayObj = rawDay as Record<string, unknown>;
    for (const slot of MEAL_SLOT_ORDER) {
      const rawMeal = dayObj[slot];
      if (!rawMeal || typeof rawMeal !== "object") continue;
      const mealObj = rawMeal as Record<string, unknown>;
      if (typeof mealObj.recipeId === "string" && mealObj.recipeId.length > 0) {
        const servingsOverride =
          typeof mealObj.servingsOverride === "number" &&
          Number.isFinite(mealObj.servingsOverride)
            ? Math.min(20, Math.max(1, Math.round(mealObj.servingsOverride)))
            : undefined;
        plan[day][slot] = {
          recipeId: mealObj.recipeId,
          ...(servingsOverride !== undefined ? { servingsOverride } : {}),
        };
      }
    }
  }
  return plan;
}

export function sanitizePersistedState(raw: unknown): SofrehPersistedState | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const groceryRaw =
    obj.grocery && typeof obj.grocery === "object"
      ? (obj.grocery as Record<string, unknown>)
      : {};

  const checkedItemIds = Array.isArray(groceryRaw.checkedItemIds)
    ? groceryRaw.checkedItemIds.filter((x): x is string => typeof x === "string")
    : [];

  const manualItems = Array.isArray(groceryRaw.manualItems)
    ? groceryRaw.manualItems.filter(
        (item): item is SofrehPersistedState["grocery"]["manualItems"][number] =>
          Boolean(
            item &&
              typeof item === "object" &&
              typeof (item as Record<string, unknown>).id === "string" &&
              typeof (item as Record<string, unknown>).nameFa === "string"
          )
      )
    : [];

  const customPricesToman: Record<string, number> = {};
  if (
    groceryRaw.customPricesToman &&
    typeof groceryRaw.customPricesToman === "object"
  ) {
    for (const [k, v] of Object.entries(
      groceryRaw.customPricesToman as Record<string, unknown>
    )) {
      if (typeof v === "number" && Number.isFinite(v) && v >= 0) {
        customPricesToman[k] = Math.round(v);
      }
    }
  }

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    household: sanitizeHousehold(obj.household),
    weeklyPlan: obj.weeklyPlan
      ? sanitizeWeeklyPlan(obj.weeklyPlan)
      : { ...EMPTY_WEEKLY_PLAN },
    grocery: {
      checkedItemIds,
      manualItems,
      customPricesToman,
    },
  };
}

export const localStorageSofrehAdapter: SofrehStorageAdapter = {
  async loadState() {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      return sanitizePersistedState(parsed);
    } catch {
      return null;
    }
  },

  async saveState(state: SofrehPersistedState) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully; in-memory state stays intact.
    }
  },

  async resetState() {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  },
};
