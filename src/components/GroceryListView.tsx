"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Copy,
  EyeOff,
  Pencil,
  Plus,
  ShoppingBasket,
  Trash2,
} from "lucide-react";
import { AppIcon } from "@/components/ui/AppIcon";
import { Button } from "@/components/ui/Button";
import { IngredientIcon } from "@/components/ui/IngredientIcon";
import {
  GirihBackdrop,
  ShamsehDivider,
} from "@/components/ui/PersianOrnaments";
import { Select, type SelectOption } from "@/components/ui/Select";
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
  "tablespoon",
  "cup",
  "bunch",
];

const CATEGORY_OPTIONS: SelectOption<IngredientCategory>[] =
  INGREDIENT_CATEGORY_ORDER.map((cat) => ({
    value: cat,
    label: INGREDIENT_CATEGORY_LABELS_FA[cat],
  }));

const UNIT_OPTIONS: SelectOption<MeasurementUnit>[] = MANUAL_UNITS.map((u) => ({
  value: u,
  label: UNIT_LABELS_FA[u],
}));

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
  const [hidePantry, setHidePantry] = useState(false);
  const [newName, setNewName] = useState("");
  const [newQty, setNewQty] = useState("1");
  const [newUnit, setNewUnit] = useState<MeasurementUnit>("piece");
  const [newCategory, setNewCategory] = useState<IngredientCategory>("other");
  const [newPrice, setNewPrice] = useState("");
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");

  const visibleItems = useMemo(() => {
    if (!hidePantry) return items;
    return items.filter(
      (item) => !item.ingredientId || !pantryStaples.includes(item.ingredientId)
    );
  }, [items, hidePantry, pantryStaples]);

  const grouped = useMemo(() => {
    const map = new Map<IngredientCategory, AggregatedGroceryItem[]>();
    for (const cat of INGREDIENT_CATEGORY_ORDER) {
      map.set(cat, []);
    }
    for (const item of visibleItems) {
      const bucket = map.get(item.category) ?? [];
      bucket.push(item);
      map.set(item.category, bucket);
    }
    return Array.from(map.entries()).filter(([, list]) => list.length > 0);
  }, [visibleItems]);

  const remainingCount = useMemo(
    () => visibleItems.filter((i) => !i.checked).length,
    [visibleItems]
  );

  const estimatedTotal = useMemo(
    () => calculateGroceryTotal(visibleItems),
    [visibleItems]
  );

  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const parsedQty = Math.max(0.1, Number(newQty) || 1);
    const parsedPrice = Math.max(0, Number(newPrice) || 0);
    onAddManualItem({
      nameFa: trimmed,
      quantity: parsedQty,
      unit: newUnit,
      category: newCategory,
      estimatedCostToman: parsedPrice,
    });
    setNewName("");
    setNewQty("1");
    setNewPrice("");
  };

  const handleCopy = async () => {
    const lines = grouped.flatMap(([cat, catItems]) => [
      `• ${INGREDIENT_CATEGORY_LABELS_FA[cat]}:`,
      ...catItems.map(
        (i) =>
          `  ${i.checked ? "[x]" : "[ ]"} ${i.nameFa} — ${formatQuantityWithUnitFa(
            i.quantity,
            i.unit
          )}`
      ),
    ]);
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
    } catch {
      // Clipboard may be restricted
    }
    onCopyList();
  };

  return (
    <div className="space-y-7">
      {/* Section 1: Market Ledger Header Band */}
      <section className="relative overflow-hidden rounded-[16px] bg-[#F2ECE1] border border-[#E5DDD0] p-5 sm:p-7">
        <GirihBackdrop />
        <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#B85A3A]">
              <span className="w-1.5 h-1.5 rotate-45 bg-[#B85A3A]" />
              <span>خرید هفتگی بازار و تره‌بار</span>
            </span>
            <h1 className="mt-1 text-2xl sm:text-[28px] font-bold text-[#1C201E] tracking-tight">
              فهرست خرید هفته
            </h1>
            <p className="mt-1 text-[13px] text-[#545B56] tabular-nums">
              {toPersianDigits(remainingCount)} قلم باقی‌مانده از{" "}
              {toPersianDigits(visibleItems.length)} قلم · برآورد:{" "}
              <strong className="text-[#1C201E]">
                {formatToman(estimatedTotal)}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pantryStaples.length > 0 && (
              <button
                type="button"
                onClick={() => setHidePantry((p) => !p)}
                className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-[10px] border text-xs font-medium transition-colors cursor-pointer ${
                  hidePantry
                    ? "bg-[#146C70] border-[#146C70] text-[#FFFDF9]"
                    : "bg-[#FFFDF9] border-[#E5DDD0] text-[#545B56] hover:border-[#146C70]/50"
                }`}
              >
                <AppIcon icon={EyeOff} size="xs" />
                <span>مخفی‌کردن اقلام خانه</span>
              </button>
            )}
            <Button
              variant="secondary"
              size="md"
              onClick={handleCopy}
              disabled={visibleItems.length === 0}
            >
              <AppIcon icon={Copy} size="sm" />
              <span>کپی فهرست</span>
            </Button>
          </div>
        </div>

        <div className="relative mt-4 pt-3 border-t border-[#E5DDD0] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#545B56]">
            بودجهٔ هفتگی:{" "}
            <strong className="text-[#1C201E] tabular-nums">
              {formatToman(budgetSummary.weeklyBudgetToman)}
            </strong>
          </span>
          <span
            className={`px-2.5 py-1 rounded-[6px] font-semibold tabular-nums ${
              budgetSummary.isOverBudget
                ? "bg-[#F7ECE7] text-[#B85A3A]"
                : "bg-[#FFFDF9] text-[#146C70]"
            }`}
          >
            {budgetSummary.isOverBudget
              ? `${formatToman(Math.abs(budgetSummary.remainingToman))} بیش از بودجه`
              : `${formatToman(budgetSummary.remainingToman)} مانده از بودجه`}
          </span>
        </div>
      </section>

      {/* Section 2: Add Manual Item */}
      <form
        onSubmit={handleAddManual}
        className="p-4 rounded-[14px] bg-[#FFFDF9] border border-[#E5DDD0] grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-end"
      >
        <div className="col-span-2 sm:col-span-4">
          <label className="block text-[11px] font-semibold text-[#545B56] mb-1">
            افزودن قلم دستی
          </label>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="مثلاً نان سنگک یا چای..."
            className="w-full h-9 px-3 rounded-[10px] bg-[#F9F6F0] border border-[#E5DDD0] text-[13px] text-[#1C201E] placeholder:text-[#8A8E88] focus:outline-none focus:border-[#146C70]"
          />
        </div>

        <div className="col-span-1 sm:col-span-2">
          <label className="block text-[11px] font-semibold text-[#545B56] mb-1">
            مقدار
          </label>
          <input
            type="number"
            min="0.1"
            step="0.1"
            value={newQty}
            onChange={(e) => setNewQty(e.target.value)}
            className="w-full h-9 px-3 rounded-[10px] bg-[#F9F6F0] border border-[#E5DDD0] text-[13px] text-[#1C201E] tabular-nums focus:outline-none focus:border-[#146C70]"
          />
        </div>

        <div className="col-span-1 sm:col-span-2">
          <label className="block text-[11px] font-semibold text-[#545B56] mb-1">
            واحد
          </label>
          <Select<MeasurementUnit>
            value={newUnit}
            onChange={setNewUnit}
            options={UNIT_OPTIONS}
            ariaLabel="واحد اندازه‌گیری"
          />
        </div>

        <div className="col-span-1 sm:col-span-2">
          <label className="block text-[11px] font-semibold text-[#545B56] mb-1">
            دسته
          </label>
          <Select<IngredientCategory>
            value={newCategory}
            onChange={setNewCategory}
            options={CATEGORY_OPTIONS}
            ariaLabel="دسته‌بندی خرید"
          />
        </div>

        <div className="col-span-1 sm:col-span-2">
          <Button type="submit" variant="primary" size="md" className="w-full">
            <AppIcon icon={Plus} size="sm" />
            <span>افزودن</span>
          </Button>
        </div>
      </form>

      {/* Section 3: Empty State or Grouped Market Ledger */}
      {grouped.length === 0 ? (
        <div className="py-16 text-center space-y-3 rounded-[16px] bg-[#FFFDF9] border border-[#E5DDD0]">
          <div className="w-12 h-12 mx-auto rounded-[12px] bg-[#F2ECE1] flex items-center justify-center text-[#146C70]">
            <AppIcon icon={ShoppingBasket} size="lg" />
          </div>
          <p className="text-sm font-bold text-[#1C201E]">
            فهرست خرید خالی است
          </p>
          <p className="text-xs text-[#545B56]">
            برای ساخت خودکار فهرست خرید، ابتدا وعده‌های هفته را بچینید.
          </p>
          <Button variant="primary" size="md" onClick={onGoToPlanner}>
            رفتن به برنامه هفته
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([cat, catItems]) => (
            <section
              key={cat}
              aria-label={INGREDIENT_CATEGORY_LABELS_FA[cat]}
              className="rounded-[14px] bg-[#FFFDF9] border border-[#E5DDD0] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between pb-2">
                <h2 className="text-sm font-bold text-[#1C201E] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rotate-45 bg-[#146C70]" />
                  <span>{INGREDIENT_CATEGORY_LABELS_FA[cat]}</span>
                </h2>
                <span className="text-[11px] text-[#8A8E88] tabular-nums">
                  {toPersianDigits(catItems.length)} قلم
                </span>
              </div>
              <ShamsehDivider className="mb-1" />

              <div className="divide-y divide-[#E5DDD0]/75">
                {catItems.map((item) => {
                  const catalog = item.ingredientId
                    ? INGREDIENT_CATALOG_MAP.get(item.ingredientId)
                    : undefined;
                  const unitPrice = catalog
                    ? getEffectiveUnitPrice(catalog, customPricesToman)
                    : 0;
                  const isEditingPrice =
                    item.ingredientId && editingPriceId === item.ingredientId;

                  return (
                    <div
                      key={item.key}
                      className={`py-3 last:pb-1 flex items-center justify-between gap-3 transition-opacity ${
                        item.checked ? "opacity-50" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => onToggleItem(item.key)}
                          aria-label={`تیک‌زدن ${item.nameFa}`}
                          className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                            item.checked
                              ? "bg-[#146C70] border-[#146C70] text-[#FFFDF9]"
                              : "bg-[#F9F6F0] border-[#D4C9B6] hover:border-[#146C70]"
                          }`}
                        >
                          {item.checked && (
                            <Check strokeWidth={2.2} className="w-3 h-3" />
                          )}
                        </button>

                        <IngredientIcon
                          ingredientId={item.ingredientId}
                          category={item.category}
                          alt={item.nameFa}
                          size="sm"
                        />

                        <div className="min-w-0">
                          <span
                            className={`block text-[13px] font-semibold text-[#1C201E] truncate ${
                              item.checked ? "line-through" : ""
                            }`}
                          >
                            {item.nameFa}
                          </span>
                          <span className="block text-xs text-[#545B56] tabular-nums">
                            {formatQuantityWithUnitFa(item.quantity, item.unit)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isEditingPrice && item.ingredientId ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const val = Math.max(0, Number(priceDraft) || 0);
                              onUpdateIngredientPrice(item.ingredientId!, val);
                              setEditingPriceId(null);
                            }}
                            className="flex items-center gap-1"
                          >
                            <input
                              type="number"
                              value={priceDraft}
                              onChange={(e) => setPriceDraft(e.target.value)}
                              className="w-24 h-7 px-2 text-xs rounded-[6px] bg-[#F9F6F0] border border-[#146C70] tabular-nums focus:outline-none"
                              autoFocus
                            />
                            <Button type="submit" size="sm" variant="primary">
                              ثبت
                            </Button>
                          </form>
                        ) : (
                          <>
                            <span className="text-xs font-semibold text-[#1C201E] tabular-nums">
                              {item.estimatedCostToman !== null
                                ? formatToman(item.estimatedCostToman)
                                : "—"}
                            </span>
                            {item.ingredientId && catalog && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPriceId(item.ingredientId!);
                                  setPriceDraft(String(unitPrice));
                                }}
                                aria-label={`ویرایش قیمت ${item.nameFa}`}
                                className="p-1.5 rounded-[7px] text-[#8A8E88] hover:text-[#146C70] hover:bg-[#F2ECE1] transition-colors cursor-pointer"
                              >
                                <AppIcon icon={Pencil} size="xs" />
                              </button>
                            )}
                            {item.manualId && (
                              <button
                                type="button"
                                onClick={() => onRemoveManualItem(item.manualId!)}
                                aria-label={`حذف ${item.nameFa}`}
                                className="p-1.5 rounded-[7px] text-[#8A8E88] hover:text-[#B85A3A] hover:bg-[#F7ECE7] transition-colors cursor-pointer"
                              >
                                <AppIcon icon={Trash2} size="xs" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
