import type { MeasurementUnit, UnitGroup } from "./types";
import { formatQuantityNumberFa } from "./format";

export const UNIT_LABELS_FA: Record<MeasurementUnit, string> = {
  gram: "گرم",
  kilogram: "کیلوگرم",
  milliliter: "میلی‌لیتر",
  liter: "لیتر",
  piece: "عدد",
  tablespoon: "قاشق غذاخوری",
  teaspoon: "قاشق چای‌خوری",
  cup: "پیمانه",
  bunch: "دسته",
  pinch: "به مقدار لازم",
};

export function getUnitGroup(unit: MeasurementUnit): UnitGroup {
  switch (unit) {
    case "gram":
    case "kilogram":
      return "mass";
    case "milliliter":
    case "liter":
      return "volume";
    case "piece":
      return "piece";
    case "tablespoon":
      return "tablespoon";
    case "teaspoon":
      return "teaspoon";
    case "cup":
      return "cup";
    case "bunch":
      return "bunch";
    case "pinch":
      return "pinch";
  }
}

export function areUnitsCompatible(
  unitA: MeasurementUnit,
  unitB: MeasurementUnit
): boolean {
  return getUnitGroup(unitA) === getUnitGroup(unitB);
}

/**
 * Converts a quantity to its canonical base unit within its UnitGroup:
 * - mass -> gram
 * - volume -> milliliter
 * - others -> 1:1
 */
export function normalizeToBaseUnit(
  quantity: number,
  unit: MeasurementUnit
): { quantity: number; baseUnit: MeasurementUnit; unitGroup: UnitGroup } {
  const unitGroup = getUnitGroup(unit);
  if (unit === "kilogram") {
    return { quantity: quantity * 1000, baseUnit: "gram", unitGroup };
  }
  if (unit === "liter") {
    return { quantity: quantity * 1000, baseUnit: "milliliter", unitGroup };
  }
  if (unit === "pinch") {
    return { quantity: 0, baseUnit: "pinch", unitGroup };
  }
  return { quantity, baseUnit: unit, unitGroup };
}

/**
 * Converts a base-unit quantity back to a human-friendly display unit & number.
 * e.g. 1500 gram -> 1.5 kilogram; 1200 milliliter -> 1.2 liter.
 */
export function toDisplayUnit(
  baseQuantity: number,
  baseUnit: MeasurementUnit
): { quantity: number; unit: MeasurementUnit } {
  if (baseUnit === "gram" && baseQuantity >= 1000) {
    return {
      quantity: Math.round((baseQuantity / 1000) * 100) / 100,
      unit: "kilogram",
    };
  }
  if (baseUnit === "milliliter" && baseQuantity >= 1000) {
    return {
      quantity: Math.round((baseQuantity / 1000) * 100) / 100,
      unit: "liter",
    };
  }
  return {
    quantity: Math.round(baseQuantity * 10) / 10,
    unit: baseUnit,
  };
}

export function formatQuantityWithUnitFa(
  quantity: number,
  unit: MeasurementUnit
): string {
  if (unit === "pinch" || quantity <= 0) {
    return UNIT_LABELS_FA.pinch;
  }
  const numStr = formatQuantityNumberFa(quantity);
  return `${numStr} ${UNIT_LABELS_FA[unit]}`;
}
