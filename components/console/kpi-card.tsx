import * as Icons from "lucide-react";
import { cn } from "@/lib/utils";
import type { Kpi } from "@/lib/types";

const toneTextClass: Record<Kpi["deltaTone"], string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-info",
  neutral: "text-muted-foreground",
  brand: "text-brand",
};

export function KpiCard({ kpi, className }: { kpi: Kpi; className?: string }) {
  const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[toPascalCase(kpi.icon)];

  return (
    <div
      className={cn(
        "flex flex-col gap-2.5 rounded-md border border-border bg-card p-4 shadow-xs",
        className
      )}
    >
      <div className="flex items-center gap-2">
        {Icon && <Icon className="size-3.5 text-muted-foreground" />}
        <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          {kpi.label}
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="font-numeric text-2xl font-semibold tracking-tight">{kpi.value}</span>
        <span className={cn("text-xs font-semibold", toneTextClass[kpi.deltaTone])}>
          {kpi.delta}
        </span>
      </div>
      <span className="text-[11.5px] text-muted-foreground">{kpi.sub}</span>
    </div>
  );
}

function toPascalCase(kebab: string): string {
  return kebab
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}
