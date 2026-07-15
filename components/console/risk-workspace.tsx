"use client";

import { useMemo, useState } from "react";
import { ArrowDownWideNarrow, Gauge, Search, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/console/section-card";
import { StatusBadge } from "@/components/console/status-badge";
import { Sparkline } from "@/components/charts/sparkline";
import { MerchantDrawer } from "@/components/console/merchant-drawer";
import { flaggedMerchantsTotal } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { Merchant } from "@/lib/types";

type FilterKey = "risk60" | "kybPending" | "cbHigh" | "digitalGoods";

const filterDefs: { key: FilterKey; label: string; test: (m: Merchant) => boolean }[] = [
  { key: "risk60", label: "Risk ≥ 60", test: (m) => m.riskScore >= 60 },
  { key: "kybPending", label: "KYB pending", test: (m) => m.kyb === "pending" },
  { key: "cbHigh", label: "Chargeback > 1%", test: (m) => m.chargebackHigh },
  { key: "digitalGoods", label: "Digital goods", test: (m) => m.mcc === "MCC 5817" },
];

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

const sparkColor: Record<Merchant["riskTier"], string> = {
  critical: "var(--danger)",
  high: "#e07b39",
  medium: "var(--warning)",
  low: "var(--teal-400)",
};

export function RiskWorkspace({ merchants }: { merchants: Merchant[] }) {
  const [search, setSearch] = useState("");
  const [activeFilters, setActiveFilters] = useState<Set<FilterKey>>(new Set(["risk60"]));
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const toggleFilter = (key: FilterKey) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const filtered = useMemo(() => {
    return merchants
      .filter((m) => [...activeFilters].every((key) => filterDefs.find((f) => f.key === key)!.test(m)))
      .filter((m) => m.id.toLowerCase().includes(search.trim().toLowerCase()))
      .sort((a, b) => b.riskScore - a.riskScore);
  }, [merchants, activeFilters, search]);

  const selected = merchants.find((m) => m.id === selectedId) ?? null;
  const critical = merchants.find((m) => m.riskTier === "critical" && m.flags.includes("Card testing"));
  const velocity = merchants.find((m) => m.flags.some((f) => f.startsWith("Velocity")));

  return (
    <>
      <div className="grid grid-cols-2 gap-3.5">
        {critical && (
          <AlertStripCard
            icon={ShieldAlert}
            title={`${critical.id} crossed critical threshold (${critical.riskScore})`}
            description={`Chargeback ratio ${critical.chargebackRatio} · card-testing pattern detected 41m ago`}
            onReview={() => setSelectedId(critical.id)}
          />
        )}
        {velocity && (
          <AlertStripCard
            icon={Gauge}
            title={`${velocity.id} velocity ${(velocity.transactionsPerHour / 100).toFixed(1)}× baseline`}
            description={`${velocity.transactionsPerHour} txn/hr vs 100 baseline · ${velocity.newCardShare}% new cards · auto-hold suggested`}
            onReview={() => setSelectedId(velocity.id)}
          />
        )}
      </div>

      <SectionCard>
        <div className="flex flex-wrap items-center gap-2.5 border-b border-border px-5 py-3.5">
          <div className="flex w-60 items-center gap-2 rounded-md border border-border bg-muted px-3 py-1.5">
            <Search className="size-3.5 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter merchants…"
              className="w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          {filterDefs.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => toggleFilter(f.key)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
                activeFilters.has(f.key)
                  ? "border-teal-700 bg-teal-50 text-teal-800"
                  : "border-border bg-card text-muted-foreground hover:bg-muted"
              )}
            >
              {f.label}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Sorted by risk score</span>
            <ArrowDownWideNarrow className="size-3.5 text-muted-foreground" />
          </div>
        </div>

        <div className="grid grid-cols-[2fr_1.2fr_1fr_1.3fr_0.9fr_1.6fr_1fr] gap-3 border-b border-border px-5 py-2">
          {["Merchant", "Risk score", "KYB", "Velocity", "CB ratio", "Fraud indicators", "Last review"].map(
            (h, i) => (
              <span
                key={h}
                className={cn(
                  "text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase",
                  i === 6 && "text-right"
                )}
              >
                {h}
              </span>
            )
          )}
        </div>

        {filtered.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSelectedId(m.id)}
            className="grid w-full grid-cols-[2fr_1.2fr_1fr_1.3fr_0.9fr_1.6fr_1fr] items-center gap-3 border-b border-border px-5 py-3 text-left transition-colors last:border-0 hover:bg-muted"
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-[13px] font-semibold">{m.id}</span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {m.mid} · {m.mcc}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "shrink-0 rounded-sm px-1.5 py-1 font-mono text-xs font-semibold",
                  m.riskTier === "critical"
                    ? "bg-danger-bg text-danger"
                    : m.riskTier === "high"
                      ? "bg-[#fdf0e4] text-[#e07b39]"
                      : m.riskTier === "medium"
                        ? "bg-warning-bg text-warning"
                        : "bg-success-bg text-success"
                )}
              >
                {m.riskScore}
              </span>
              <div className="h-1 w-13.5 max-w-13.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${m.riskScore}%`, background: sparkColor[m.riskTier] }}
                />
              </div>
            </div>
            <StatusBadge tone={kybTone[m.kyb]}>{kybLabel[m.kyb]}</StatusBadge>
            <div className="flex items-center gap-2">
              <Sparkline
                data={m.sparkline}
                width={60}
                height={18}
                color={sparkColor[m.riskTier]}
                strokeWidth={1.5}
              />
              <span className="font-numeric text-xs text-muted-foreground">
                {m.transactionsPerHour}/hr
              </span>
            </div>
            <span
              className={cn(
                "font-numeric text-[12.5px] font-medium",
                m.chargebackHigh ? "text-danger" : "text-muted-foreground"
              )}
            >
              {m.chargebackRatio}
            </span>
            <div className="flex flex-wrap gap-1.25">
              {m.flags.length === 0 ? (
                <span className="text-[11.5px] text-muted-foreground">—</span>
              ) : (
                m.flags.slice(0, 2).map((flag, i) => (
                  <span
                    key={flag}
                    className={cn(
                      "rounded-full px-2 py-1 text-[10.5px] font-medium whitespace-nowrap",
                      i === 0 ? "bg-danger-bg text-danger" : "bg-warning-bg text-warning"
                    )}
                  >
                    {flag}
                  </span>
                ))
              )}
            </div>
            <span className="text-right text-xs text-muted-foreground">{m.lastReviewed}</span>
          </button>
        ))}

        <div className="flex items-center justify-between px-5 py-3">
          <span className="text-xs text-muted-foreground">
            Showing {filtered.length} of {flaggedMerchantsTotal} flagged merchants
          </span>
          <div className="flex gap-1.5">
            <Button variant="secondary" size="sm" disabled>
              Previous
            </Button>
            <Button variant="secondary" size="sm" disabled>
              Next
            </Button>
          </div>
        </div>
      </SectionCard>

      <MerchantDrawer
        merchant={selected}
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      />
    </>
  );
}

function AlertStripCard({
  icon: Icon,
  title,
  description,
  onReview,
}: {
  icon: typeof ShieldAlert;
  title: string;
  description: string;
  onReview: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-[#eec3c3] bg-danger-bg px-4 py-3">
      <Icon className="size-4.5 shrink-0 text-danger" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[13px] font-semibold">{title}</span>
        <span className="text-[11.5px] text-muted-foreground">{description}</span>
      </div>
      <button
        type="button"
        onClick={onReview}
        className="shrink-0 rounded-sm px-2 py-1.5 text-[12.5px] font-semibold text-danger transition-colors hover:bg-danger/10"
      >
        Review →
      </button>
    </div>
  );
}
