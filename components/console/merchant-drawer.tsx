"use client";

import { toast } from "sonner";
import {
  CircleCheck,
  CircleAlert,
  CircleX,
  CreditCard,
  Globe,
  Repeat2,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/console/status-badge";
import { Sparkline } from "@/components/charts/sparkline";
import { MoneyText } from "@/components/console/money-text";
import { chargebacksByMerchant, defaultChargebacks } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { Merchant } from "@/lib/types";

const kybTone: Record<Merchant["kyb"], "success" | "warning" | "danger"> = {
  verified: "success",
  pending: "warning",
  expired: "danger",
  mismatch: "danger",
};

const kybLabel: Record<Merchant["kyb"], string> = {
  verified: "Verified",
  pending: "Pending",
  expired: "Expired",
  mismatch: "Mismatch",
};

const kybChecklist = [
  { label: "Business registration", state: "ok" as const, note: "verified 12 Mar" },
  { label: "Director identity (2 of 2)", state: "ok" as const, note: "verified 12 Mar" },
  { label: "Beneficial ownership (UBO)", state: "warn" as const, note: "docs requested" },
  { label: "Bank account ownership", state: "bad" as const, note: "mismatch" },
];

const fraudIndicators = [
  {
    icon: CreditCard,
    tone: "danger" as const,
    text: "Card testing: 214 low-value auths (৳50–৳200) from 61 BINs in 3h, 92% declined.",
  },
  {
    icon: Globe,
    tone: "warning" as const,
    text: "Geo anomaly: 44% of volume from IPs outside registered operating region.",
  },
  {
    icon: Repeat2,
    tone: "warning" as const,
    text: "Refund loop: refund rate 8.9% vs category median 1.7%.",
  },
];

export function MerchantDrawer({
  merchant,
  open,
  onOpenChange,
}: {
  merchant: Merchant | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!merchant) return null;
  const chargebacks = chargebacksByMerchant[merchant.id] ?? defaultChargebacks;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-120">
        <SheetHeader className="gap-3 border-b border-border px-6 pt-5 pb-4">
          <div className="flex items-start gap-3">
            <div className="flex flex-1 flex-col gap-1">
              <SheetTitle className="font-display text-xl leading-tight font-semibold tracking-tight">
                {merchant.id}
              </SheetTitle>
              <SheetDescription className="font-mono text-xs">
                {merchant.mid} · {merchant.mcc} · onboarded {merchant.onboarded}
              </SheetDescription>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "font-display rounded-md px-3 py-2.5 text-2xl leading-none font-semibold",
                  merchant.riskTier === "critical"
                    ? "bg-danger-bg text-danger"
                    : "bg-[#fdf0e4] text-[#e07b39]"
                )}
              >
                {merchant.riskScore}
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold capitalize">{merchant.riskTier} risk</span>
                <span className="text-[11px] text-muted-foreground">▲ 18 pts in 7 days</span>
              </div>
            </div>
            <span className="h-7 w-px bg-border" />
            <StatusBadge tone={kybTone[merchant.kyb]}>KYB {kybLabel[merchant.kyb]}</StatusBadge>
            <span className="text-xs text-muted-foreground">
              CB ratio{" "}
              <span
                className={cn(
                  "font-numeric font-semibold",
                  merchant.chargebackHigh ? "text-danger" : "text-foreground"
                )}
              >
                {merchant.chargebackRatio}
              </span>
            </span>
          </div>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-4.5">
          <section className="flex flex-col gap-2">
            <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Transaction velocity · 7 days
            </span>
            <Sparkline
              data={[58, 56, 59, 55, 57, 54, 56, 52, 55, 50, 46, 40, 34, 26, 20, 14, 10, 8, 6].reverse()}
              height={70}
              color="var(--danger)"
              className="w-full"
            />
            <div className="flex gap-4 text-[11.5px] text-muted-foreground">
              <span>
                Now{" "}
                <span className="font-numeric font-semibold text-danger">
                  {merchant.transactionsPerHour} txn/hr
                </span>
              </span>
              <span>
                Baseline <span className="font-numeric">100 txn/hr</span>
              </span>
              <span>
                New-card share{" "}
                <span className="font-numeric font-semibold">{merchant.newCardShare}%</span>
              </span>
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              KYB verification
            </span>
            <div className="overflow-hidden rounded-md border border-border">
              {kybChecklist.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2.5 border-b border-border px-3.5 py-2.5 last:border-0"
                >
                  {item.state === "ok" && <CircleCheck className="size-3.75 text-success" />}
                  {item.state === "warn" && <CircleAlert className="size-3.75 text-warning" />}
                  {item.state === "bad" && <CircleX className="size-3.75 text-danger" />}
                  <span className="flex-1 text-[12.5px]">{item.label}</span>
                  <span
                    className={cn(
                      "text-[11px]",
                      item.state === "ok"
                        ? "text-muted-foreground"
                        : item.state === "warn"
                          ? "font-semibold text-warning"
                          : "font-semibold text-danger"
                    )}
                  >
                    {item.note}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Fraud indicators
            </span>
            <div className="flex flex-col gap-1.5">
              {fraudIndicators.map((f, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex items-start gap-2.5 rounded-md px-3.5 py-2.5",
                    f.tone === "danger" ? "bg-danger-bg" : "bg-warning-bg"
                  )}
                >
                  <f.icon
                    className={cn(
                      "mt-0.5 size-3.5 shrink-0",
                      f.tone === "danger" ? "text-danger" : "text-warning"
                    )}
                  />
                  <span className="text-xs leading-relaxed">{f.text}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Recent chargebacks
            </span>
            <div className="overflow-hidden rounded-md border border-border">
              {chargebacks.map((cb) => (
                <div
                  key={cb.ref}
                  className="flex items-center gap-2.5 border-b border-border px-3.5 py-2 last:border-0"
                >
                  <span className="font-mono text-[11.5px] text-muted-foreground">{cb.ref}</span>
                  <span className="flex-1 text-xs text-muted-foreground">{cb.reason}</span>
                  <MoneyText value={cb.amount} className="text-xs font-medium" />
                  <span className="text-[11px] text-muted-foreground">{cb.when}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <SheetFooter className="flex-row gap-2 border-t border-border bg-card px-6 py-3.5">
          <Button
            variant="destructive"
            onClick={() =>
              toast.error(`Payouts frozen for ${merchant.id}`, {
                description: "Audit entry recorded",
              })
            }
          >
            Freeze payouts
          </Button>
          <Button variant="secondary">Request documents</Button>
          <span className="flex-1" />
          <Button
            variant="default"
            onClick={() => {
              onOpenChange(false);
              toast.success(`${merchant.id} marked reviewed`, { description: "by nadia.a" });
            }}
          >
            Mark reviewed
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
