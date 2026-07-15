"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Activity,
  ShieldAlert,
  Scale,
  Webhook,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  channelHealth,
  deadLetterCount,
  merchantsNeedingReviewCount,
  openAmlCaseCount,
} from "@/lib/mock-data";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  count?: number;
  countTone?: "default" | "danger";
};

const monitorItems: NavItem[] = [
  { href: "/operations", label: "Operations dashboard", icon: LayoutDashboard },
  {
    href: "/channels",
    label: "Channel health",
    icon: Activity,
    count: channelHealth.filter((c) => c.status === "degraded").length,
  },
];

const riskItems: NavItem[] = [
  { href: "/risk", label: "Merchant risk", icon: ShieldAlert, count: merchantsNeedingReviewCount },
  { href: "/aml", label: "AML cases", icon: Scale, count: openAmlCaseCount },
];

const devItems: NavItem[] = [
  {
    href: "/webhooks",
    label: "Webhook delivery",
    icon: Webhook,
    count: deadLetterCount,
    countTone: "danger",
  },
];

function NavSection({ label, items, pathname }: { label: string; items: NavItem[]; pathname: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wide text-sidebar-foreground/70 uppercase">
        {label}
      </div>
      {items.map((item) => {
        const active = pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors",
              active
                ? "bg-white/9 font-semibold text-sidebar-foreground"
                : "text-sidebar-foreground/80 hover:bg-white/6 hover:text-sidebar-foreground"
            )}
          >
            <Icon className="size-4 shrink-0" />
            <span className="flex-1 text-left">{item.label}</span>
            {item.count ? (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 font-mono text-[11px] font-semibold",
                  item.countTone === "danger"
                    ? "bg-danger/25 text-[#f2a4a4]"
                    : "bg-white/10 text-sidebar-primary/90"
                )}
              >
                {item.count}
              </span>
            ) : null}
          </Link>
        );
      })}
    </div>
  );
}

export function ConsoleSidebar() {
  const pathname = usePathname();
  const nominalCount = channelHealth.filter((c) => c.status !== "degraded").length;

  return (
    <nav className="flex w-58 shrink-0 flex-col gap-5 overflow-y-auto bg-sidebar px-3 pt-5 pb-4 text-sidebar-foreground">
      <div className="flex items-center gap-2.5 px-2.5">
        <Image
          src="/logo.png"
          alt="DooitPay"
          width={84}
          height={24}
          className="w-21 brightness-0 invert"
          priority
        />
        <span className="rounded-full border border-sidebar-border px-2 py-1 text-[10px] font-semibold tracking-wide text-sidebar-primary/80 uppercase">
          Ops
        </span>
      </div>

      <NavSection label="Monitor" items={monitorItems} pathname={pathname} />
      <NavSection label="Risk & compliance" items={riskItems} pathname={pathname} />
      <NavSection label="Developer" items={devItems} pathname={pathname} />

      <div className="mt-auto flex flex-col gap-3 border-t border-sidebar-border pt-3.5">
        <div className="flex items-center gap-2">
          <span className="relative flex size-1.75 shrink-0">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-chart-2 opacity-60" />
            <span className="relative inline-flex size-full rounded-full bg-chart-2" />
          </span>
          <span className="text-xs text-sidebar-primary/90">
            Live · {nominalCount} of {channelHealth.length} rails nominal
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-[11px] font-semibold text-sidebar-primary-foreground">
            NA
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-medium text-sidebar-foreground">Nadia Ahmed</span>
            <span className="text-[11px] text-sidebar-primary/80">Risk operations · L2</span>
          </div>
        </div>
      </div>
    </nav>
  );
}
