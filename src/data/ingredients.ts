import type { IngredientCatalogItem } from "@/lib/types";

export const INGREDIENT_CATALOG: IngredientCatalogItem[] = [
  // سبزیجات و صیفی‌جات (vegetables)
  { id: "onion", nameFa: "پیاز", category: "vegetables", defaultUnit: "kilogram", pricePerUnitToman: 35000, unitStep: 0.25 },
  { id: "garlic", nameFa: "سیر", category: "vegetables", defaultUnit: "piece", pricePerUnitToman: 8000, unitStep: 1 },
  { id: "tomato", nameFa: "گوجه‌فرنگی", category: "vegetables", defaultUnit: "kilogram", pricePerUnitToman: 48000, unitStep: 0.25, allergens: ["tomato"] },
  { id: "potato", nameFa: "سیب‌زمینی", category: "vegetables", defaultUnit: "kilogram", pricePerUnitToman: 42000, unitStep: 0.25 },
  { id: "eggplant", nameFa: "بادمجان", category: "vegetables", defaultUnit: "kilogram", pricePerUnitToman: 55000, unitStep: 0.25, allergens: ["eggplant"] },
  { id: "cucumber", nameFa: "خیار", category: "vegetables", defaultUnit: "kilogram", pricePerUnitToman: 45000, unitStep: 0.25 },
  { id: "mushroom", nameFa: "قارچ دکمه‌ای", category: "vegetables", defaultUnit: "gram", pricePerUnitToman: 220, unitStep: 100 },
  { id: "broccoli", nameFa: "کلم بروکلی", category: "vegetables", defaultUnit: "gram", pricePerUnitToman: 160, unitStep: 100 },
  { id: "green-bean", nameFa: "لوبیا سبز", category: "vegetables", defaultUnit: "kilogram", pricePerUnitToman: 85000, unitStep: 0.25 },
  { id: "carrot", nameFa: "هویج", category: "vegetables", defaultUnit: "kilogram", pricePerUnitToman: 32000, unitStep: 0.25 },
  { id: "spinach", nameFa: "اسفناج", category: "vegetables", defaultUnit: "kilogram", pricePerUnitToman: 65000, unitStep: 0.25 },
  { id: "sabzi-ghormeh", nameFa: "سبزی قرمه‌سبزی", category: "vegetables", defaultUnit: "kilogram", pricePerUnitToman: 120000, unitStep: 0.25 },
  { id: "sabzi-kuku", nameFa: "سبزی کوکو", category: "vegetables", defaultUnit: "kilogram", pricePerUnitToman: 110000, unitStep: 0.25 },
  { id: "sabzi-ash", nameFa: "سبزی آش", category: "vegetables", defaultUnit: "kilogram", pricePerUnitToman: 110000, unitStep: 0.25 },
  { id: "sabzi-polo", nameFa: "سبزی پلو", category: "vegetables", defaultUnit: "kilogram", pricePerUnitToman: 115000, unitStep: 0.25 },
  { id: "sabzi-khordan", nameFa: "سبزی خوردن", category: "vegetables", defaultUnit: "bunch", pricePerUnitToman: 35000, unitStep: 1 },
  { id: "bell-pepper", nameFa: "فلفل دلمه‌ای", category: "vegetables", defaultUnit: "piece", pricePerUnitToman: 15000, unitStep: 1 },
  { id: "lemon-fresh", nameFa: "لیموترش تازه", category: "vegetables", defaultUnit: "piece", pricePerUnitToman: 8000, unitStep: 1 },
  { id: "parsley", nameFa: "جعفری تازه", category: "vegetables", defaultUnit: "bunch", pricePerUnitToman: 25000, unitStep: 1 },

  // گوشت و مرغ (protein)
  { id: "lamb-stew", nameFa: "گوشت خورشتی گوسفندی", category: "protein", defaultUnit: "kilogram", pricePerUnitToman: 780000, unitStep: 0.1 },
  { id: "ground-beef", nameFa: "گوشت چرخ‌کرده مخلوط", category: "protein", defaultUnit: "kilogram", pricePerUnitToman: 590000, unitStep: 0.1 },
  { id: "chicken-bone", nameFa: "مرغ تازه (ران و سینه)", category: "protein", defaultUnit: "kilogram", pricePerUnitToman: 145000, unitStep: 0.25 },
  { id: "chicken-breast", nameFa: "سینه مرغ بدون استخوان", category: "protein", defaultUnit: "kilogram", pricePerUnitToman: 210000, unitStep: 0.25 },
  { id: "fish-fillet", nameFa: "ماهی قزل‌آلا یا سفید", category: "protein", defaultUnit: "kilogram", pricePerUnitToman: 360000, unitStep: 0.25, allergens: ["fish"] },

  // لبنیات و تخم‌مرغ (dairy-eggs)
  { id: "egg", nameFa: "تخم‌مرغ", category: "dairy-eggs", defaultUnit: "piece", pricePerUnitToman: 7500, unitStep: 1, allergens: ["egg"] },
  { id: "kashk", nameFa: "کشک پاستوریزه", category: "dairy-eggs", defaultUnit: "gram", pricePerUnitToman: 260, unitStep: 100, allergens: ["dairy"] },
  { id: "feta-cheese", nameFa: "پنیر سفید ایرانی", category: "dairy-eggs", defaultUnit: "gram", pricePerUnitToman: 380, unitStep: 100, allergens: ["dairy"] },
  { id: "butter", nameFa: "کره حیوانی", category: "dairy-eggs", defaultUnit: "gram", pricePerUnitToman: 850, unitStep: 50, allergens: ["dairy"] },
  { id: "yogurt", nameFa: "ماست چکیده یا ساده", category: "dairy-eggs", defaultUnit: "gram", pricePerUnitToman: 140, unitStep: 100, allergens: ["dairy"] },
  { id: "milk", nameFa: "شیر تازه", category: "dairy-eggs", defaultUnit: "milliliter", pricePerUnitToman: 50, unitStep: 250, allergens: ["dairy"] },

  // حبوبات (legumes)
  { id: "red-kidney-bean", nameFa: "لوبیا قرمز", category: "legumes", defaultUnit: "kilogram", pricePerUnitToman: 185000, unitStep: 0.1 },
  { id: "pinto-bean", nameFa: "لوبیا چیتی", category: "legumes", defaultUnit: "kilogram", pricePerUnitToman: 195000, unitStep: 0.1 },
  { id: "split-pea", nameFa: "لپه", category: "legumes", defaultUnit: "kilogram", pricePerUnitToman: 170000, unitStep: 0.1 },
  { id: "lentil", nameFa: "عدس", category: "legumes", defaultUnit: "kilogram", pricePerUnitToman: 165000, unitStep: 0.1 },
  { id: "chickpea", nameFa: "نخود", category: "legumes", defaultUnit: "kilogram", pricePerUnitToman: 160000, unitStep: 0.1 },

  // برنج و غلات (grains-rice)
  { id: "persian-rice", nameFa: "برنج ایرانی", category: "grains-rice", defaultUnit: "kilogram", pricePerUnitToman: 165000, unitStep: 0.25 },
  { id: "spaghetti", nameFa: "ماکارونی رشته‌ای", category: "grains-rice", defaultUnit: "gram", pricePerUnitToman: 110, unitStep: 100, allergens: ["gluten"] },
  { id: "ash-noodle", nameFa: "رشته آش", category: "grains-rice", defaultUnit: "gram", pricePerUnitToman: 120, unitStep: 100, allergens: ["gluten"] },
  { id: "barley", nameFa: "جو پوست‌کنده", category: "grains-rice", defaultUnit: "kilogram", pricePerUnitToman: 95000, unitStep: 0.1, allergens: ["gluten"] },
  { id: "bread-sangak", nameFa: "نان سنگک یا بربری", category: "grains-rice", defaultUnit: "piece", pricePerUnitToman: 15000, unitStep: 1, allergens: ["gluten"] },
  { id: "breadcrumbs", nameFa: "پودر سوخاری", category: "grains-rice", defaultUnit: "gram", pricePerUnitToman: 220, unitStep: 50, allergens: ["gluten"] },

  // ادویه و چاشنی (spices-condiments)
  { id: "tomato-paste", nameFa: "رب گوجه‌فرنگی", category: "spices-condiments", defaultUnit: "tablespoon", pricePerUnitToman: 4500, unitStep: 1, allergens: ["tomato"] },
  { id: "pomegranate-paste", nameFa: "رب انار", category: "spices-condiments", defaultUnit: "tablespoon", pricePerUnitToman: 9000, unitStep: 1 },
  { id: "dried-lime", nameFa: "لیمو عمانی", category: "spices-condiments", defaultUnit: "piece", pricePerUnitToman: 7000, unitStep: 1 },
  { id: "barberry", nameFa: "زرشک پلویی", category: "spices-condiments", defaultUnit: "gram", pricePerUnitToman: 650, unitStep: 25 },
  { id: "saffron", nameFa: "زعفران دم‌کرده", category: "spices-condiments", defaultUnit: "tablespoon", pricePerUnitToman: 25000, unitStep: 1 },
  { id: "turmeric", nameFa: "زردچوبه", category: "spices-condiments", defaultUnit: "pinch", pricePerUnitToman: 0, unitStep: 1 },
  { id: "dried-mint", nameFa: "نعناع خشک", category: "spices-condiments", defaultUnit: "tablespoon", pricePerUnitToman: 5000, unitStep: 1 },
  { id: "cinnamon", nameFa: "دارچین", category: "spices-condiments", defaultUnit: "pinch", pricePerUnitToman: 0, unitStep: 1 },
  { id: "salt-pepper", nameFa: "نمک و فلفل سیاه", category: "spices-condiments", defaultUnit: "pinch", pricePerUnitToman: 0, unitStep: 1 },
  { id: "cooking-oil", nameFa: "روغن مایع پخت‌وپز", category: "spices-condiments", defaultUnit: "tablespoon", pricePerUnitToman: 3200, unitStep: 1 },
  { id: "olive-oil", nameFa: "روغن زیتون", category: "spices-condiments", defaultUnit: "tablespoon", pricePerUnitToman: 6500, unitStep: 1 },
  { id: "soy-sauce", nameFa: "سس سویا", category: "spices-condiments", defaultUnit: "tablespoon", pricePerUnitToman: 5500, unitStep: 1, allergens: ["soy"] },
  { id: "sesame", nameFa: "کنجد", category: "spices-condiments", defaultUnit: "tablespoon", pricePerUnitToman: 4000, unitStep: 1, allergens: ["sesame"] },

  // سایر اقلام (other)
  { id: "walnut", nameFa: "مغز گردو", category: "other", defaultUnit: "gram", pricePerUnitToman: 780, unitStep: 50, allergens: ["nuts"] },
  { id: "raisin", nameFa: "کشمش پلویی", category: "other", defaultUnit: "gram", pricePerUnitToman: 320, unitStep: 50 },
  { id: "date", nameFa: "خرما", category: "other", defaultUnit: "gram", pricePerUnitToman: 240, unitStep: 50 },
  { id: "apple", nameFa: "سیب تازه", category: "other", defaultUnit: "piece", pricePerUnitToman: 18000, unitStep: 1 },
  { id: "banana", nameFa: "موز", category: "other", defaultUnit: "piece", pricePerUnitToman: 22000, unitStep: 1 },
  { id: "honey", nameFa: "عسل طبیعی", category: "other", defaultUnit: "tablespoon", pricePerUnitToman: 14000, unitStep: 1 },
];

export const INGREDIENT_CATALOG_MAP = new Map<string, IngredientCatalogItem>(
  INGREDIENT_CATALOG.map((item) => [item.id, item])
);
