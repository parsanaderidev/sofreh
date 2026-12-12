export type WeekdayId =
  | "shanbeh"
  | "yekshanbeh"
  | "doshanbeh"
  | "seshanbeh"
  | "chaharshanbeh"
  | "panjshanbeh"
  | "jomeh";

export type MealSlot = "breakfast" | "lunch" | "dinner" | "snack";

export type CuisineTag =
  | "iranian"
  | "mediterranean"
  | "italian"
  | "asian"
  | "turkish"
  | "indian";

export type DietaryPattern =
  | "none"
  | "vegetarian"
  | "vegan"
  | "pescatarian"
  | "low-carb"
  | "high-protein";

export type DietaryTag =
  | "vegetarian"
  | "vegan"
  | "pescatarian"
  | "low-carb"
  | "high-protein"
  | "budget-friendly"
  | "quick"
  | "light";

export type AllergenId =
  | "dairy"
  | "egg"
  | "gluten"
  | "nuts"
  | "fish"
  | "soy"
  | "sesame"
  | "eggplant"
  | "tomato";

export type EquipmentId =
  | "stove"
  | "oven"
  | "microwave"
  | "air-fryer"
  | "rice-cooker"
  | "pressure-cooker"
  | "blender"
  | "grill";

export type CookingDifficulty = "easy" | "moderate" | "elaborate";

export type RecipeCategory =
  | "khoresht"
  | "polo"
  | "breakfast"
  | "quick"
  | "ash-soup"
  | "vegetarian"
  | "international"
  | "snack";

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
  adultsCount: number;
  childrenCount: number;
  /** Effective serving count derived from adults + children */
  membersCount: number;
  weeklyBudgetToman: number;
  preferredSlots: MealSlot[];
  planningDays: WeekdayId[];
  cookingDays: WeekdayId[];
  cuisinePreferences: CuisineTag[];
  dietaryPattern: DietaryPattern;
  allergies: AllergenId[];
  dislikedIngredientIds: string[];
  equipment: EquipmentId[];
  maxCookTimeMinutes: number | null;
  preferredDifficulty: CookingDifficulty | "any";
  preferBatchCooking: boolean;
  pantryStaples: string[];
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
  illustrationKey: string;
  category: RecipeCategory;
  cuisine: CuisineTag;
  mealTypes: MealSlot[];
  dietaryTags: DietaryTag[];
  allergens: AllergenId[];
  requiredEquipment: EquipmentId[];
  difficulty: CookingDifficulty;
  servings: number;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  ingredients: RecipeIngredient[];
  preparationStepsFa: string[];
}

export interface IngredientCatalogItem {
  id: string;
  nameFa: string;
  category: IngredientCategory;
  defaultUnit: MeasurementUnit;
  /** Illustrative approximate price in Toman per 1 defaultUnit */
  pricePerUnitToman: number;
  unitStep: number;
  allergens?: AllergenId[];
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

export const MEAL_SLOT_ORDER: MealSlot[] = [
  "breakfast",
  "lunch",
  "dinner",
  "snack",
];

export const MEAL_SLOT_LABELS_FA: Record<MealSlot, string> = {
  breakfast: "صبحانه",
  lunch: "ناهار",
  dinner: "شام",
  snack: "میان‌وعده",
};

export const CUISINE_LABELS_FA: Record<CuisineTag, string> = {
  iranian: "ایرانی اصیل",
  mediterranean: "مدیترانه‌ای",
  italian: "ایتالیایی",
  asian: "آسیایی",
  turkish: "ترکی",
  indian: "هندی",
};

export const DIETARY_PATTERN_LABELS_FA: Record<
  DietaryPattern,
  { label: string; description: string }
> = {
  none: {
    label: "بدون محدودیت خاص",
    description: "همه انواع غذاهای متعادل خانگی",
  },
  vegetarian: {
    label: "گیاهخواری",
    description: "بدون گوشت، مرغ و ماهی (لبنیات و تخم‌مرغ مجاز)",
  },
  vegan: {
    label: "وگان (کاملاً گیاهی)",
    description: "بدون هرگونه فرآورده حیوانی از جمله لبنیات، تخم‌مرغ و عسل",
  },
  pescatarian: {
    label: "ماهی‌خوار (پسکاتارین)",
    description: "بدون گوشت قرمز و مرغ؛ ماهی مجاز است",
  },
  "low-carb": {
    label: "کم‌کربوهیدرات",
    description: "کاهش برنج، نان و پاستا و تمرکز بر سبزیجات و پروتئین",
  },
  "high-protein": {
    label: "پرپروتئین",
    description: "تمرکز بر غذاهای سرشار از پروتئین حیوانی یا گیاهی",
  },
};

export const ALLERGEN_LABELS_FA: Record<AllergenId, string> = {
  dairy: "لبنیات",
  egg: "تخم‌مرغ",
  gluten: "گلوتن و گندم",
  nuts: "آجیل و مغزها",
  fish: "ماهی و غذاهای دریایی",
  soy: "سویا",
  sesame: "کنجد",
  eggplant: "بادمجان",
  tomato: "گوجه‌فرنگی",
};

export const EQUIPMENT_LABELS_FA: Record<EquipmentId, string> = {
  stove: "اجاق گاز",
  oven: "فر",
  microwave: "مایکروویو",
  "air-fryer": "هواپز",
  "rice-cooker": "پلوپز",
  "pressure-cooker": "زودپز",
  blender: "مخلوط‌کن / غذاساز",
  grill: "گریل / منقل",
};

export const RECIPE_CATEGORY_LABELS_FA: Record<RecipeCategory, string> = {
  khoresht: "خورش",
  polo: "پلو و چلو",
  breakfast: "صبحانه",
  quick: "سبک و فوری",
  "ash-soup": "آش و سوپ",
  vegetarian: "گیاهی",
  international: "ملل",
  snack: "میان‌وعده",
};

export const DIETARY_TAG_LABELS_FA: Record<DietaryTag, string> = {
  vegetarian: "گیاهی",
  vegan: "وگان",
  pescatarian: "ماهی‌محور",
  "low-carb": "کم‌کربوهیدرات",
  "high-protein": "پروتئینی",
  "budget-friendly": "اقتصادی",
  quick: "سریع",
  light: "سبک",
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

export function computeEffectiveMembers(
  adultsCount: number,
  childrenCount: number
): number {
  const adults = Math.max(1, Math.round(adultsCount));
  const children = Math.max(0, Math.round(childrenCount));
  return Math.min(20, Math.max(1, Math.round(adults + children * 0.7)));
}

export const DEFAULT_HOUSEHOLD_SETTINGS: HouseholdSettings = {
  adultsCount: 2,
  childrenCount: 1,
  membersCount: 3,
  weeklyBudgetToman: 3_500_000,
  preferredSlots: ["breakfast", "lunch", "dinner"],
  planningDays: [...WEEKDAY_ORDER],
  cookingDays: [...WEEKDAY_ORDER],
  cuisinePreferences: ["iranian"],
  dietaryPattern: "none",
  allergies: [],
  dislikedIngredientIds: [],
  equipment: ["stove"],
  maxCookTimeMinutes: null,
  preferredDifficulty: "any",
  preferBatchCooking: false,
  pantryStaples: ["salt-pepper", "turmeric", "cooking-oil"],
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
