"use client";

import { usePathname } from "next/navigation";
import { ChevronRight, Search, Bell, CircleHelp } from "lucide-react";
import { StatusBadge } from "@/components/console/status-badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const titles: Record<string, string> = {
  "/operations": "Operations dashboard",
  "/risk": "Merchant risk",
  "/aml": "AML case management",
  "/channels": "Channel health",
  "/webhooks": "Webhook delivery",
};

export function ConsoleTopbar() {
  const pathname = usePathname();
  const screenTitle = titles[pathname] ?? "Operations console";

  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-border bg-card px-6">
      <div className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
        <span>Operations console</span>
        <ChevronRight className="size-3.5" />
        <span className="font-semibold text-foreground">{screenTitle}</span>
      </div>

      <div className="flex-1" />

      <div className="flex w-80 items-center gap-2 rounded-md border border-border bg-muted px-3 py-1.5">
        <Search className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="flex-1 truncate text-[13px] text-muted-foreground">
          Search merchants, cases, events…
        </span>
        <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
          ⌘K
        </span>
      </div>

      <StatusBadge tone="brand" dot>
        Production
      </StatusBadge>

      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                aria-label="Notifications"
                className="relative grid size-8.5 place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-muted"
              />
            }
          >
            <Bell className="size-4.25" />
            <span className="absolute top-1.5 right-1.5 size-1.75 rounded-full border-[1.5px] border-card bg-danger" />
          </TooltipTrigger>
          <TooltipContent>Notifications</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                aria-label="Help"
                className="grid size-8.5 place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-muted"
              />
            }
          >
            <CircleHelp className="size-4.25" />
          </TooltipTrigger>
          <TooltipContent>Help</TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
