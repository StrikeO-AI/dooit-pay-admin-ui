import type { Money } from "./types";

/**
 * Lakh/crore ("Indian numbering") digit grouping for the integer part of a
 * BDT amount, per Docs/05_DESIGN_SYSTEM.md: last 3 digits grouped normally,
 * remaining digits grouped in pairs (৳ 1,50,050.00, not ৳ 150,050.00).
 */
function groupLakhCrore(intPart: string): string {
  const negative = intPart.startsWith("-");
  const digits = negative ? intPart.slice(1) : intPart;
  if (digits.length <= 3) return (negative ? "-" : "") + digits;

  const last3 = digits.slice(-3);
  const rest = digits.slice(0, -3);
  const groups: string[] = [];
  for (let i = rest.length; i > 0; i -= 2) {
    groups.unshift(rest.slice(Math.max(0, i - 2), i));
  }
  return (negative ? "-" : "") + groups.join(",") + "," + last3;
}

/** Full "৳ 1,50,050.00" style display — tabular numerals, poisha always shown. */
export function formatMoney(money: Money): string {
  const minor = Math.round(money.amountMinor);
  const negative = minor < 0;
  const abs = Math.abs(minor);
  const rupees = Math.floor(abs / 100);
  const poisha = abs % 100;
  const grouped = groupLakhCrore(String(rupees));
  return `৳ ${negative ? "-" : ""}${grouped}.${String(poisha).padStart(2, "0")}`;
}

/** Compact headline form for KPI tiles: ৳4.82Cr / ৳48.2L / ৳9.4K */
export function formatCompactMoney(money: Money): string {
  const rupees = Math.abs(money.amountMinor) / 100;
  const sign = money.amountMinor < 0 ? "-" : "";
  if (rupees >= 1_00_00_000) return `৳${sign}${(rupees / 1_00_00_000).toFixed(2)}Cr`;
  if (rupees >= 1_00_000) return `৳${sign}${(rupees / 1_00_000).toFixed(1)}L`;
  if (rupees >= 1_000) return `৳${sign}${(rupees / 1_000).toFixed(1)}K`;
  return `৳${sign}${rupees.toFixed(0)}`;
}

export function money(amountMinor: number): Money {
  return { amountMinor, currency: "BDT" };
}

/** Author mock/derived amounts in crore/lakh BDT without manual poisha math. */
export function crore(n: number): Money {
  return money(Math.round(n * 1_00_00_000 * 100));
}

export function lakh(n: number): Money {
  return money(Math.round(n * 1_00_000 * 100));
}
