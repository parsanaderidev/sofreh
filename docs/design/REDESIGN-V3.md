# Sofreh V3 — Complete Product & UI/UX Redesign Specification

## 1. Audit of Current App & Redesign Goals
- **Logo:** Preserved untouched (`SofrehLogo.tsx`, `icon.svg`).
- **Weekly Planner:** Previously used heavy dish photographs in the 7-day matrix and meal rows. V3 replaces them with **lightweight, cohesive 3D ingredient/food illustrations** (`IngredientIcon`) so the planner scans effortlessly like NeatEat. Dish photography is reserved selectively for Recipe Discovery (`دستور غذاها`) and optional Recipe Details.
- **Onboarding:** Upgraded from 6 basic steps to a thoughtful **10-step progressive flow** covering household (adults + children), meal slots (including optional snacks), cooking days, cuisine/food preferences, dietary patterns, strict searchable allergies, searchable disliked ingredients, kitchen equipment, cooking time/effort, and weekly budget.
- **Recommendation Engine:** Replaced simple cost-sorting with a **strict, deterministic, transparent recommendation engine** (`src/lib/recommender.ts`) that never violates allergies, dietary restrictions, dislikes, or equipment, scores ingredient reuse and cuisine match, respects budget, and explains impossibilities/substitutions clearly.

## 2. Cohesive Ingredient Illustration Strategy
- All ingredient & planner icons use MIT-licensed **Microsoft Fluent Emoji 3D** PNGs stored locally in `public/images/ingredients/`, rendered inside soft `#f4f4f0` rounded containers with zero mixed outline/emoji styles.

## 3. Core Experiences (4 Focused Screens)
1. **Onboarding & Preferences (`GuidedSetupFlow` + `HouseholdSetupModal`)**
2. **Weekly Meal Planner (`WeeklyPlannerView` with 3D illustrations + recommendation diagnostics)**
3. **Recipe & Ingredient Browser (`RecipesView` + `RecipeDetailModal` with preparation steps & ingredient scaling)**
4. **Smart Grocery List & Budget (`GroceryListView` + `BudgetSummaryBar` with approximate vs. edited prices & substitution hints)**
