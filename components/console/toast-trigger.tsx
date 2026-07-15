"use client";

import { toast } from "sonner";
import { cn } from "@/lib/utils";

type ToastKind = "success" | "error" | "warning" | "info";

/** Fires a sonner toast on click — the shared primitive behind every mock "action" button in the console. */
export function ToastTrigger({
  title,
  description,
  kind = "success",
  className,
  children,
}: {
  title: string;
  description?: string;
  kind?: ToastKind;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => toast[kind](title, description ? { description } : undefined)}
      className={cn(
        "rounded-sm border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted",
        className
      )}
    >
      {children}
    </button>
  );
}
