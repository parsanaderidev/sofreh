const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(input: number | string): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function formatPersianNumber(value: number): string {
  const rounded = Math.round(value);
  const formatted = new Intl.NumberFormat("fa-IR").format(rounded);
  return formatted;
}

export function formatToman(amount: number): string {
  return `${formatPersianNumber(amount)} تومان`;
}

export function formatQuantityNumberFa(quantity: number): string {
  if (quantity <= 0) return "";
  const rounded = Math.round(quantity * 10) / 10;
  const formatted = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(1).replace(/\.0$/, "").replace(".", "٫");
  return toPersianDigits(formatted);
}

export function formatMinutesFa(minutes: number): string {
  if (minutes < 60) {
    return `${toPersianDigits(minutes)} دقیقه`;
  }
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (rem === 0) {
    return `${toPersianDigits(hours)} ساعت`;
  }
  return `${toPersianDigits(hours)} ساعت و ${toPersianDigits(rem)} دقیقه`;
}
