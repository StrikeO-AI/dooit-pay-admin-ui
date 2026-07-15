import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionCard, SectionLinkButton } from "@/components/console/section-card";
import { KpiCard } from "@/components/console/kpi-card";
import { StatusBadge } from "@/components/console/status-badge";
import { BarSpark } from "@/components/charts/bar-spark";
import { AcknowledgeButton } from "@/components/console/acknowledge-button";
import {
  activityFeed,
  alertSeverityTone,
  amlCases,
  amlQueueStats,
  channelHealth,
  merchants,
  opsAlerts,
  opsKpis,
  riskDistribution,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const errTextClass: Record<string, string> = {
  danger: "text-danger",
  warning: "text-warning",
  neutral: "text-muted-foreground",
};

const webhookFailuresPerHour = [
  15, 19, 11, 17, 23, 13, 18, 10, 16, 21, 14, 19, 25, 17, 29, 45, 67, 79, 71, 55, 27, 17, 13, 10,
];

export default function OperationsPage() {
  const criticalAlerts = opsAlerts.filter((a) => a.severity === "Critical").length;
  const warningAlerts = opsAlerts.filter((a) => a.severity === "Warning").length;
  const needsReview = [...merchants].sort((a, b) => b.riskScore - a.riskScore).slice(0, 3);
  const topCases = amlCases.slice(0, 3);
  const riskTotal =
    riskDistribution.low + riskDistribution.medium + riskDistribution.high + riskDistribution.critical;

  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-7 py-6 pb-10">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-[26px] leading-none font-semibold tracking-tight">
            Operations dashboard
          </h1>
          <span className="text-[13px] text-muted-foreground">
            System overview across payments, risk and compliance · updated 8s ago
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm">
            Last 24 hours
          </Button>
          <Button variant="secondary" size="sm">
            Export report
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-md border border-[#ecd9a3] bg-warning-bg px-4 py-3">
        <TriangleAlert className="size-4.5 shrink-0 text-warning" />
        <div className="flex flex-1 flex-col gap-0.5">
          <span className="text-[13px] font-semibold">
            Bangla QR degraded — elevated gateway timeouts since 13:42 UTC
          </span>
          <span className="text-xs text-muted-foreground">
            p95 latency 2,340ms (baseline 410ms) · error rate 4.1% · incident INC-2231 open ·
            auto-routing 38% of volume to UnionPay QR
          </span>
        </div>
        <Link
          href="/channels"
          className="rounded-sm px-2 py-1.5 text-[13px] font-semibold text-warning transition-colors hover:bg-warning/10"
        >
          View channel →
        </Link>
      </div>

      <div className="grid grid-cols-5 gap-3.5">
        {opsKpis.map((kpi) => (
          <KpiCard key={kpi.label} kpi={kpi} />
        ))}
      </div>

      <div className="grid grid-cols-[1fr_380px] items-start gap-5">
        {/* Left column */}
        <div className="flex min-w-0 flex-col gap-5">
          <SectionCard
            title="Channel health"
            meta="6 rails · 60s window"
            action={<SectionLinkButton>Open monitor →</SectionLinkButton>}
          >
            <div className="grid grid-cols-[1.4fr_0.7fr_1.1fr_0.7fr_0.8fr] gap-3 border-b border-border px-5 py-2">
              {["Channel", "Uptime 24h", "p95 latency", "Errors", "TPS"].map((h, i) => (
                <span
                  key={h}
                  className={cn(
                    "text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase",
                    i === 4 && "text-right"
                  )}
                >
                  {h}
                </span>
              ))}
            </div>
            {channelHealth.map((c) => (
              <div
                key={c.name}
                className="grid grid-cols-[1.4fr_0.7fr_1.1fr_0.7fr_0.8fr] items-center gap-3 border-b border-border px-5 py-2.5 last:border-0"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      c.status === "degraded"
                        ? "animate-pulse bg-danger"
                        : c.status === "elevated_errors"
                          ? "bg-warning"
                          : "bg-success"
                    )}
                  />
                  <span className="truncate text-[13px] font-medium">{c.name}</span>
                </div>
                <span className="font-numeric text-[12.5px] font-medium">{c.uptime}</span>
                <div className="flex items-center gap-2">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        c.status === "degraded"
                          ? "bg-danger"
                          : c.status === "elevated_errors"
                            ? "bg-warning"
                            : "bg-chart-2"
                      )}
                      style={{ width: `${Math.min(100, (c.p95Ms / 2500) * 100)}%` }}
                    />
                  </div>
                  <span className="font-numeric w-14 text-[12px] text-muted-foreground">
                    {c.p95Label}
                  </span>
                </div>
                <span className={cn("font-numeric text-[12.5px] font-medium", errTextClass[c.errTone] ?? "text-foreground")}>
                  {c.errRate}
                </span>
                <span className="font-numeric text-right text-[12.5px] font-medium text-muted-foreground">
                  {c.tps}
                </span>
              </div>
            ))}
          </SectionCard>

          <SectionCard
            title="Real-time alerts"
            action={
              <div className="flex gap-1.5">
                <StatusBadge tone="danger">{criticalAlerts} critical</StatusBadge>
                <StatusBadge tone="warning">{warningAlerts} warning</StatusBadge>
              </div>
            }
          >
            {opsAlerts.map((a) => (
              <div
                key={a.id}
                className="flex items-center gap-3.5 border-b border-border px-5 py-3 last:border-0"
              >
                <StatusBadge tone={alertSeverityTone[a.severity]} className="w-16 justify-center">
                  {a.severity}
                </StatusBadge>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[13px] font-medium">{a.message}</span>
                  <span className="text-[11.5px] text-muted-foreground">
                    {a.source} · {a.time}
                  </span>
                </div>
                <AcknowledgeButton message={a.message} />
              </div>
            ))}
          </SectionCard>

          <SectionCard
            title="Webhook failures"
            meta="per hour · last 24h"
            action={<SectionLinkButton>Open inspector →</SectionLinkButton>}
            padded
            className="gap-3"
          >
            <div className="flex flex-col gap-3">
              <BarSpark
                data={webhookFailuresPerHour}
                colorFor={(v) => (v > 35 ? "var(--danger)" : "var(--slate-300)")}
              />
              <span className="text-xs text-muted-foreground">
                Spike 14:00–19:00 traced to{" "}
                <span className="font-mono text-[11.5px]">api.northline.dev</span> returning 503
                — 128 failed deliveries, 17 in dead-letter queue.
              </span>
            </div>
          </SectionCard>
        </div>

        {/* Right column */}
        <div className="flex min-w-0 flex-col gap-5">
          <SectionCard
            title="Merchant risk"
            action={
              <Link
                href="/risk"
                className="rounded-sm px-2 py-1 text-xs font-semibold text-teal-600 hover:bg-muted"
              >
                View all →
              </Link>
            }
            padded
            className="gap-3.5"
          >
            <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
              <div
                className="bg-chart-2"
                style={{ flex: riskDistribution.low / riskTotal }}
              />
              <div
                className="bg-warning"
                style={{ flex: riskDistribution.medium / riskTotal }}
              />
              <div className="bg-[#e07b39]" style={{ flex: riskDistribution.high / riskTotal }} />
              <div className="bg-danger" style={{ flex: riskDistribution.critical / riskTotal }} />
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              <RiskLegendRow color="bg-chart-2" label="Low" value={riskDistribution.low} />
              <RiskLegendRow color="bg-warning" label="Medium" value={riskDistribution.medium} />
              <RiskLegendRow color="bg-[#e07b39]" label="High" value={riskDistribution.high} />
              <RiskLegendRow color="bg-danger" label="Critical" value={riskDistribution.critical} />
            </div>
            <div className="flex flex-col gap-2.5 border-t border-border pt-3">
              <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                Needs review
              </span>
              {needsReview.map((m) => (
                <div key={m.id} className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "rounded-sm px-1.5 py-1 font-mono text-xs font-semibold",
                      m.riskTier === "critical"
                        ? "bg-danger-bg text-danger"
                        : "bg-[#fdf0e4] text-[#e07b39]"
                    )}
                  >
                    {m.riskScore}
                  </span>
                  <span className="flex-1 text-[13px] font-medium">{m.id}</span>
                  <span className="text-[11px] text-muted-foreground">
                    {m.chargebackHigh ? `CB ${m.chargebackRatio}` : m.kyb === "expired" ? "KYB expired" : `velocity ${(m.transactionsPerHour / 100).toFixed(1)}×`}
                  </span>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            title="Active AML cases"
            action={
              <Link
                href="/aml"
                className="rounded-sm px-2 py-1 text-xs font-semibold text-teal-600 hover:bg-muted"
              >
                Queue →
              </Link>
            }
            padded
            className="gap-3"
          >
            <div className="flex gap-3.5">
              <AmlStat value={amlQueueStats.open} label="open" />
              <AmlStat value={amlQueueStats.slaBreach} label="SLA breach" tone="danger" />
              <AmlStat value={amlQueueStats.unassigned} label="unassigned" />
            </div>
            <div className="flex flex-col gap-2 border-t border-border pt-2.5">
              {topCases.map((c) => (
                <div key={c.id} className="flex items-center gap-2.5">
                  <span className="font-mono text-[11.5px] font-medium text-muted-foreground">
                    {c.id}
                  </span>
                  <span className="flex-1 truncate text-[12.5px]">
                    {c.typology} · {c.subject}
                  </span>
                  <span
                    className={cn(
                      "text-[10.5px] font-semibold",
                      c.slaTone === "danger"
                        ? "text-danger"
                        : c.slaTone === "warning"
                          ? "text-warning"
                          : "text-muted-foreground"
                    )}
                  >
                    {c.slaLabel}
                  </span>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Activity" padded className="gap-1">
            {activityFeed.map((ev) => (
              <div key={ev.id} className="flex gap-3 py-2">
                <span
                  className={cn(
                    "flex size-6.5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
                    ev.tone === "brand"
                      ? "bg-teal-700 text-teal-100"
                      : ev.tone === "system"
                        ? "bg-muted text-muted-foreground"
                        : "bg-teal-100 text-teal-700"
                  )}
                >
                  {ev.initials}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[12.5px] leading-snug">{ev.text}</span>
                  <span className="text-[11px] text-muted-foreground">{ev.time}</span>
                </div>
              </div>
            ))}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

function RiskLegendRow({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <div className="flex items-center gap-1.75">
      <span className={cn("size-2 shrink-0 rounded-[2px]", color)} />
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="font-numeric ml-auto text-xs font-medium">{value.toLocaleString()}</span>
    </div>
  );
}

function AmlStat({
  value,
  label,
  tone,
}: {
  value: number;
  label: string;
  tone?: "danger";
}) {
  return (
    <div className="flex flex-1 flex-col gap-0.5">
      <span className={cn("font-numeric text-[22px] leading-none font-semibold", tone === "danger" && "text-danger")}>
        {value}
      </span>
      <span className="text-[11px] text-muted-foreground">{label}</span>
    </div>
  );
}
