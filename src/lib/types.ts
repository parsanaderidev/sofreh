export type WeekdayId =
  | "shanbeh"
  | "yekshanbeh"
  | "doshanbeh"
  | "seshanbeh"
  | "chaharshanbeh"
  | "panjshanbeh"
  | "jomeh";

export type MealSlot = "breakfast" | "lunch" | "dinner";

export type DietaryTag = "vegetarian" | "high-protein" | "budget-friendly" | "quick";

export type RecipeCategory =
  | "khoresht"
  | "polo"
  | "breakfast"
  | "quick"
  | "ash-soup"
  | "vegetarian";

export type IngredientCategory =
  | "vegetables"
  | "protein"
  | "dairy-eggs"
  | "legumes"
  | "grains-rice"
  | "spices-condiments"
  | "other";

export type MeasurementUnit =
  | "gram"
  | "kilogram"
  | "milliliter"
  | "liter"
  | "piece"
  | "tablespoon"
  | "teaspoon"
  | "cup"
  | "bunch"
  | "pinch";

export type UnitGroup =
  | "mass"
  | "volume"
  | "piece"
  | "tablespoon"
  | "teaspoon"
  | "cup"
  | "bunch"
  | "pinch";

export interface HouseholdSettings {
  membersCount: number;
  weeklyBudgetToman: number;
  preferredSlots: MealSlot[];
  cookingDays: WeekdayId[];
  pantryStaples: string[];
  dietaryPreferences: DietaryTag[];
  dislikedIngredients: string[];
  setupCompleted: boolean;
}

export interface RecipeIngredient {
  ingredientId: string;
  quantity: number;
  unit: MeasurementUnit;
  note?: string;
}

export interface Recipe {
  id: string;
  slug: string;
  nameFa: string;
  descriptionFa: string;
  image: string;
  category: RecipeCategory;
  dietaryTags: DietaryTag[];
  servings: number;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  ingredients: RecipeIngredient[];
}

export interface IngredientCatalogItem {
  id: string;
  nameFa: string;
  category: IngredientCategory;
  defaultUnit: MeasurementUnit;
  /** Illustrative approximate price in Toman per 1 defaultUnit */
  pricePerUnitToman: number;
  unitStep: number;
}

export interface PlannedMeal {
  recipeId: string;
  servingsOverride?: number;
}

export type DayPlan = Partial<Record<MealSlot, PlannedMeal>>;

export type WeeklyPlan = Record<WeekdayId, DayPlan>;

export interface ManualGroceryItem {
  id: string;
  nameFa: string;
  category: IngredientCategory;
  quantity: number;
  unit: MeasurementUnit;
  estimatedCostToman: number;
}

export interface GroceryListState {
  checkedItemIds: string[];
  manualItems: ManualGroceryItem[];
  customPricesToman: Record<string, number>;
}

export interface AggregatedGroceryItem {
  key: string;
  source: "plan" | "manual";
  ingredientId?: string;
  manualId?: string;
  nameFa: string;
  category: IngredientCategory;
  quantity: number;
  unit: MeasurementUnit;
  unitGroup: UnitGroup;
  estimatedCostToman: number | null;
  checked: boolean;
  recipeCount: number;
}

export interface SofrehPersistedState {
  schemaVersion: number;
  household: HouseholdSettings;
  weeklyPlan: WeeklyPlan;
  grocery: GroceryListState;
}

export interface SofrehStorageAdapter {
  loadState(): Promise<SofrehPersistedState | null>;
  saveState(state: SofrehPersistedState): Promise<void>;
  resetState(): Promise<void>;
}

export const WEEKDAY_ORDER: WeekdayId[] = [
  "shanbeh",
  "yekshanbeh",
  "doshanbeh",
  "seshanbeh",
  "chaharshanbeh",
  "panjshanbeh",
  "jomeh",
];

export const WEEKDAY_LABELS_FA: Record<WeekdayId, string> = {
  shanbeh: "شنبه",
  yekshanbeh: "یکشنبه",
  doshanbeh: "دوشنبه",
  seshanbeh: "سه‌شنبه",
  chaharshanbeh: "چهارشنبه",
  panjshanbeh: "پنج‌شنبه",
  jomeh: "جمعه",
};

export const WEEKDAY_SHORT_FA: Record<WeekdayId, string> = {
  shanbeh: "ش",
  yekshanbeh: "ی",
  doshanbeh: "د",
  seshanbeh: "س",
  chaharshanbeh: "چ",
  panjshanbeh: "پ",
  jomeh: "ج",
};

export const MEAL_SLOT_ORDER: MealSlot[] = ["breakfast", "lunch", "dinner"];

export const MEAL_SLOT_LABELS_FA: Record<MealSlot, string> = {
  breakfast: "صبحانه",
  lunch: "ناهار",
  dinner: "شام",
};

export const RECIPE_CATEGORY_LABELS_FA: Record<RecipeCategory, string> = {
  khoresht: "خورش",
  polo: "پلو و چلو",
  breakfast: "صبحانه",
  quick: "سبک و فوری",
  "ash-soup": "آش و سوپ",
  vegetarian: "گیاهی",
};

export const DIETARY_TAG_LABELS_FA: Record<DietaryTag, string> = {
  vegetarian: "گیاهی",
  "high-protein": "پروتئینی",
  "budget-friendly": "اقتصادی",
  quick: "سریع",
};

export const INGREDIENT_CATEGORY_ORDER: IngredientCategory[] = [
  "vegetables",
  "protein",
  "dairy-eggs",
  "legumes",
  "grains-rice",
  "spices-condiments",
  "other",
];

export const INGREDIENT_CATEGORY_LABELS_FA: Record<IngredientCategory, string> = {
  vegetables: "سبزیجات و صیفی‌جات",
  protein: "گوشت و مرغ",
  "dairy-eggs": "لبنیات و تخم‌مرغ",
  legumes: "حبوبات",
  "grains-rice": "برنج و غلات",
  "spices-condiments": "ادویه و چاشنی",
  other: "سایر اقلام",
};

export const DEFAULT_HOUSEHOLD_SETTINGS: HouseholdSettings = {
  membersCount: 3,
  weeklyBudgetToman: 3_500_000,
  preferredSlots: ["breakfast", "lunch", "dinner"],
  cookingDays: [
    "shanbeh",
    "yekshanbeh",
    "doshanbeh",
    "seshanbeh",
    "chaharshanbeh",
    "panjshanbeh",
    "jomeh",
  ],
  pantryStaples: ["salt-pepper", "turmeric", "cooking-oil"],
  dietaryPreferences: [],
  dislikedIngredients: [],
  setupCompleted: false,
};

export const EMPTY_WEEKLY_PLAN: WeeklyPlan = {
  shanbeh: {},
  yekshanbeh: {},
  doshanbeh: {},
  seshanbeh: {},
  chaharshanbeh: {},
  panjshanbeh: {},
  jomeh: {},
};
