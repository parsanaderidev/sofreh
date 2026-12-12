"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Info,
  Pencil,
  Plus,
  ShoppingBasket,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { IngredientIcon } from "@/components/ui/IngredientIcon";
import { INGREDIENT_CATALOG_MAP } from "@/data/ingredients";
import {
  calculateGroceryTotal,
  getEffectiveUnitPrice,
  type WeeklyBudgetSummary,
} from "@/lib/budget";
import { formatToman, toPersianDigits } from "@/lib/format";
import { formatQuantityWithUnitFa, UNIT_LABELS_FA } from "@/lib/units";
import type {
  AggregatedGroceryItem,
  IngredientCategory,
  ManualGroceryItem,
  MeasurementUnit,
} from "@/lib/types";
import {
  INGREDIENT_CATEGORY_LABELS_FA,
  INGREDIENT_CATEGORY_ORDER,
} from "@/lib/types";

interface GroceryListViewProps {
  items: AggregatedGroceryItem[];
  pantryStaples: string[];
  budgetSummary: WeeklyBudgetSummary;
  customPricesToman: Record<string, number>;
  onToggleItem: (key: string) => void;
  onAddManualItem: (item: Omit<ManualGroceryItem, "id">) => void;
  onRemoveManualItem: (manualId: string) => void;
  onUpdateIngredientPrice: (ingredientId: string, priceToman: number) => void;
  onCopyList: () => void;
  onGoToPlanner: () => void;
}

const MANUAL_UNITS: MeasurementUnit[] = [
  "piece",
  "kilogram",
  "gram",
  "liter",
  "milliliter",
  "bunch",
];

export function GroceryListView({
  items,
  pantryStaples,
  budgetSummary,
  customPricesToman,
  onToggleItem,
  onAddManualItem,
  onRemoveManualItem,
  onUpdateIngredientPrice,
  onCopyList,
  onGoToPlanner,
}: GroceryListViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [hideChecked, setHideChecked] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualCategory, setManualCategory] =
    useState<IngredientCategory>("other");
  const [manualQuantity, setManualQuantity] = useState("1");
  const [manualUnit, setManualUnit] = useState<MeasurementUnit>("piece");
  const [manualCost, setManualCost] = useState("");

  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");

  const grouped = useMemo(() => {
    const map = new Map<IngredientCategory, AggregatedGroceryItem[]>();
    for (const cat of INGREDIENT_CATEGORY_ORDER) {
      map.set(cat, []);
    }
    for (const item of items) {
      if (hideChecked && item.checked) continue;
      const list = map.get(item.category);
      if (list) list.push(item);
    }
    return INGREDIENT_CATEGORY_ORDER.map((cat) => ({
      category: cat,
      label: INGREDIENT_CATEGORY_LABELS_FA[cat],
      items: map.get(cat) ?? [],
    })).filter((g) => g.items.length > 0);
  }, [items, hideChecked]);

  const totalCost = useMemo(() => calculateGroceryTotal(items), [items]);
  const checkedCount = items.filter((i) => i.checked).length;

  const handleAddManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = manualName.trim();
    if (!trimmed) return;
    const qty = Math.max(0.1, Number(manualQuantity) || 1);
    const cost = Math.max(0, Number(manualCost.replace(/[^\d]/g, "")) || 0);
    onAddManualItem({
      nameFa: trimmed,
      category: manualCategory,
      quantity: qty,
      unit: manualUnit,
      estimatedCostToman: cost,
    });
    setManualName("");
    setManualQuantity("1");
    setManualCost("");
    setShowAddForm(false);
  };

  const startEditPrice = (ingredientId: string) => {
    const catalogItem = INGREDIENT_CATALOG_MAP.get(ingredientId);
    if (!catalogItem) return;
    const current = getEffectiveUnitPrice(catalogItem, customPricesToman);
    setEditingPriceId(ingredientId);
    setPriceDraft(String(current));
  };

  const commitPriceEdit = (ingredientId: string) => {
    const parsed = Number(priceDraft.replace(/[^\d]/g, ""));
    if (Number.isFinite(parsed) && parsed >= 0) {
      onUpdateIngredientPrice(ingredientId, parsed);
    }
    setEditingPriceId(null);
  };

  const handleCopy = async () => {
    const lines: string[] = ["لیست خرید سفره:"];
    for (const g of grouped) {
      lines.push(`\n• ${g.label}:`);
      for (const item of g.items) {
        if (item.checked) continue;
        lines.push(
          `  - ${item.nameFa} (${formatQuantityWithUnitFa(item.quantity, item.unit)})`
        );
      }
    }
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      onCopyList();
    } catch {
      onCopyList();
    }
  };

  return (
    <div className="space-y-6">
      {/* Editorial Market Ledger Header */}
      <header className="space-y-3 pb-4 border-b border-[#e4ddd0]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1f1b18]">
              لیست خرید و بازارچه
            </h1>
            <p className="text-xs sm:text-sm text-[#5c534a] mt-0.5">
              برآورد سبد:{" "}
              <strong className="text-[#1f1b18]">{formatToman(totalCost)}</strong>{" "}
              <span className="text-[#8c8276]">
                (بودجه: {formatToman(budgetSummary.weeklyBudgetToman)})
              </span>{" "}
              ·{" "}
              <span
                className={
                  budgetSummary.isOverBudget
                    ? "text-[#b86b35] font-semibold"
                    : "text-[#3e6347] font-semibold"
                }
              >
                {budgetSummary.isOverBudget
                  ? `مازاد: ${formatToman(Math.abs(budgetSummary.remainingToman))}`
                  : `مانده: ${formatToman(budgetSummary.remainingToman)}`}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {items.length > 0 && (
              <Button variant="secondary" size="sm" onClick={handleCopy}>
                <Copy className="w-3.5 h-3.5" />
                <span>کپی لیست</span>
              </Button>
            )}
            {checkedCount > 0 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setHideChecked((v) => !v)}
              >
                {hideChecked ? "نمایش همه" : "مخفی‌کردن خریداری‌شده‌ها"}
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowAddForm((v) => !v)}
            >
              <Plus className="w-4 h-4" />
              <span>افزودن دستی</span>
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5c534a]">
          <span className="inline-flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#3e6347] shrink-0" />
            قیمت‌ها تقریبی هستند؛ برای ویرایش نرخ واحد هر قلم روی آیکون مداد بزنید.
          </span>
          <span>
            {toPersianDigits(checkedCount)} از {toPersianDigits(items.length)}{" "}
            قلم خریداری شده
          </span>
        </div>

        {/* Manual Item Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddManualSubmit}
            className="mt-2 p-4 rounded-2xl bg-[#fffdf9] border border-[#e4ddd0] grid grid-cols-1 sm:grid-cols-5 gap-2.5"
          >
            <input
              type="text"
              required
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
              placeholder="نام قلم (مثلاً چای یا دستمال)"
              className="sm:col-span-2 h-9 px-3 rounded-lg border border-[#e4ddd0] bg-[#faf7f2] text-sm focus:outline-none focus:ring-2 focus:ring-[#3e6347] focus:bg-[#fffdf9]"
            />
            <select
              aria-label="دسته‌بندی"
              value={manualCategory}
              onChange={(e) =>
                setManualCategory(e.target.value as IngredientCategory)
              }
              className="h-9 px-2.5 rounded-lg border border-[#e4ddd0] bg-[#fffdf9] text-xs focus:outline-none focus:ring-2 focus:ring-[#3e6347]"
            >
              {INGREDIENT_CATEGORY_ORDER.map((cat) => (
                <option key={cat} value={cat}>
                  {INGREDIENT_CATEGORY_LABELS_FA[cat]}
                </option>
              ))}
            </select>
            <div className="flex gap-1.5">
              <input
                type="number"
                min="0.1"
                step="0.1"
                aria-label="مقدار"
                value={manualQuantity}
                onChange={(e) => setManualQuantity(e.target.value)}
                className="w-16 h-9 px-2 rounded-lg border border-[#e4ddd0] bg-[#fffdf9] text-sm text-center focus:outline-none focus:ring-2 focus:ring-[#3e6347]"
              />
              <select
                aria-label="واحد"
                value={manualUnit}
                onChange={(e) =>
                  setManualUnit(e.target.value as MeasurementUnit)
                }
                className="flex-1 h-9 px-2 rounded-lg border border-[#e4ddd0] bg-[#fffdf9] text-xs focus:outline-none focus:ring-2 focus:ring-[#3e6347]"
              >
                {MANUAL_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {UNIT_LABELS_FA[u]}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={manualCost}
                onChange={(e) =>
                  setManualCost(e.target.value.replace(/[^\d]/g, ""))
                }
                placeholder="قیمت (تومان)"
                className="flex-1 h-9 px-2.5 rounded-lg border border-[#e4ddd0] bg-[#fffdf9] text-xs text-left focus:outline-none focus:ring-2 focus:ring-[#3e6347]"
              />
              <Button type="submit" size="sm" variant="primary">
                ثبت
              </Button>
            </div>
          </form>
        )}
      </header>

      {/* Empty State */}
      {items.length === 0 ? (
        <Card padding="lg" className="text-center py-10">
          <ShoppingBasket className="w-8 h-8 text-[#8c8276] mx-auto mb-2 opacity-70" />
          <h2 className="text-sm font-bold text-[#1f1b18]">
            لیست خرید شما هنوز خالی است
          </h2>
          <p className="text-xs text-[#5c534a] mt-1 mb-4">
            با انتخاب غذاها در برنامه هفته، مواد اولیه به‌صورت خودکار اینجا جمع‌آوری می‌شوند.
          </p>
          <Button variant="primary" size="sm" onClick={onGoToPlanner}>
            رفتن به برنامه هفته
          </Button>
        </Card>
      ) : grouped.length === 0 ? (
        <Card padding="lg" className="text-center">
          <p className="text-sm font-bold text-[#1f1b18]">
            همه اقلام لیست خریداری شده‌اند
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => setHideChecked(false)}
          >
            نمایش همه اقلام
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {grouped.map((group) => (
            <Card key={group.category} padding="none" className="overflow-hidden">
              <div className="px-4 py-3 bg-[#f3ede3]/55 border-b border-[#e4ddd0] flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#1f1b18]">
                  {group.label}
                </h2>
                <span className="text-xs text-[#5c534a]">
                  {toPersianDigits(group.items.length)} قلم
                </span>
              </div>

              <ul className="divide-y divide-[#e4ddd0]">
                {group.items.map((item) => {
                  const isEditingThis =
                    item.source === "plan" &&
                    item.ingredientId &&
                    editingPriceId === item.ingredientId;
                  const catalogItem = item.ingredientId
                    ? INGREDIENT_CATALOG_MAP.get(item.ingredientId)
                    : undefined;

                  return (
                    <li
                      key={item.key}
                      className={`px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                        item.checked ? "bg-[#faf7f2]/80" : "bg-[#fffdf9]"
                      }`}
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={item.checked}
                        onClick={() => onToggleItem(item.key)}
                        className="flex items-center gap-3 min-w-0 flex-1 text-right cursor-pointer"
                      >
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            item.checked
                              ? "bg-[#3e6347] border-[#3e6347] text-[#fffdf9]"
                              : "bg-[#fffdf9] border-[#d3c9b8]"
                          }`}
                        >
                          {item.checked && <Check className="w-3.5 h-3.5" />}
                        </span>

                        <IngredientIcon
                          ingredientId={item.ingredientId}
                          category={item.category}
                          alt={item.nameFa}
                          size="sm"
                        />

                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${
                              item.checked
                                ? "line-through text-[#8c8276]"
                                : "text-[#1f1b18]"
                            }`}
                          >
                            {item.nameFa}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5c534a] mt-0.5">
                            <span>
                              {formatQuantityWithUnitFa(
                                item.quantity,
                                item.unit
                              )}
                            </span>
                            {item.source === "plan" && item.recipeCount > 1 && (
                              <span className="px-1.5 py-0.5 rounded bg-[#f3ede3] text-[10px] text-[#5c534a]">
                                در {toPersianDigits(item.recipeCount)} غذا
                              </span>
                            )}
                            {item.ingredientId &&
                              pantryStaples.includes(item.ingredientId) && (
                                <span className="px-1.5 py-0.5 rounded bg-[#e8f0e8] text-[10px] text-[#315039]">
                                  معمولاً در خانه
                                </span>
                              )}
                            {item.source === "manual" && (
                              <span className="px-1.5 py-0.5 rounded bg-[#f7ece2] text-[10px] text-[#b86b35]">
                                دستی
                              </span>
                            )}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isEditingThis && item.ingredientId && catalogItem ? (
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-[#5c534a] hidden sm:inline">
                              هر {UNIT_LABELS_FA[catalogItem.defaultUnit]}:
                            </span>
                            <input
                              type="text"
                              inputMode="numeric"
                              dir="ltr"
                              value={priceDraft}
                              onChange={(e) =>
                                setPriceDraft(
                                  e.target.value.replace(/[^\d]/g, "")
                                )
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  commitPriceEdit(item.ingredientId!);
                                } else if (e.key === "Escape") {
                                  setEditingPriceId(null);
                                }
                              }}
                              className="w-20 h-7 px-2 rounded-md border border-[#3e6347] text-xs text-left focus:outline-none"
                              aria-label={`قیمت هر ${UNIT_LABELS_FA[catalogItem.defaultUnit]} به تومان`}
                              autoFocus
                            />
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() =>
                                commitPriceEdit(item.ingredientId!)
                              }
                            >
                              ثبت
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditingPriceId(null)}
                            >
                              انصراف
                            </Button>
                          </div>
                        ) : (
                          <>
                            {item.estimatedCostToman !== null &&
                            item.estimatedCostToman > 0 ? (
                              <span className="text-xs font-semibold text-[#5c534a]">
                                {formatToman(item.estimatedCostToman)}
                              </span>
                            ) : (
                              <span className="text-[11px] text-[#8c8276]">
                                —
                              </span>
                            )}

                            {item.source === "plan" &&
                              item.ingredientId &&
                              catalogItem &&
                              catalogItem.defaultUnit !== "pinch" &&
                              item.estimatedCostToman !== null && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    startEditPrice(item.ingredientId!)
                                  }
                                  title={`ویرایش قیمت واحد (${UNIT_LABELS_FA[catalogItem.defaultUnit]})`}
                                  aria-label={`ویرایش قیمت ${item.nameFa}`}
                                  className="p-1 rounded text-[#8c8276] hover:text-[#3e6347] hover:bg-[#f3ede3] cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              )}

                            {item.source === "manual" && item.manualId && (
                              <button
                                type="button"
                                onClick={() =>
                                  onRemoveManualItem(item.manualId!)
                                }
                                aria-label={`حذف ${item.nameFa}`}
                                className="p-1 rounded text-[#8c8276] hover:text-[#9e3b33] hover:bg-[#fbeceb] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
