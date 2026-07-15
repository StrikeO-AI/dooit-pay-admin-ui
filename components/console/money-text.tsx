import { cn } from "@/lib/utils";
import type { Money } from "@/lib/types";

/**
 * Shopno's canonical amount display (Docs/05_DESIGN_SYSTEM.md §3):
 * tabular numerals, lakh/crore grouping, poisha rendered at reduced weight.
 */
export function MoneyText({
  value,
  compact,
  tone,
  className,
}: {
  value: Money;
  /** Pre-formatted compact string (e.g. "৳4.82Cr") for KPI headlines. */
  compact?: string;
  tone?: "success" | "danger" | "default";
  className?: string;
}) {
  const toneClass =
    tone === "success" ? "text-success" : tone === "danger" ? "text-danger" : "text-inherit";

  if (compact) {
    return <span className={cn("font-numeric", toneClass, className)}>{compact}</span>;
  }

  const negative = value.amountMinor < 0;
  const abs = Math.abs(Math.round(value.amountMinor));
  const rupees = Math.floor(abs / 100);
  const poisha = abs % 100;
  const grouped = groupLakhCrore(String(rupees));

  return (
    <span className={cn("font-numeric", toneClass, className)}>
      ৳ {negative ? "-" : ""}
      {grouped}
      <span className="opacity-60">.{String(poisha).padStart(2, "0")}</span>
    </span>
  );
}

function groupLakhCrore(intPart: string): string {
  if (intPart.length <= 3) return intPart;
  const last3 = intPart.slice(-3);
  const rest = intPart.slice(0, -3);
  const groups: string[] = [];
  for (let i = rest.length; i > 0; i -= 2) {
    groups.unshift(rest.slice(Math.max(0, i - 2), i));
  }
  return groups.join(",") + "," + last3;
}
