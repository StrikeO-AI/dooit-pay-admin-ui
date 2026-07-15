import { Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/console/section-card";
import { ChannelCard } from "@/components/console/channel-card";
import { ToastTrigger } from "@/components/console/toast-trigger";
import { BarSpark } from "@/components/charts/bar-spark";
import { DualLineChart } from "@/components/charts/dual-line-chart";
import { channelCards, incidents } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { Incident } from "@/lib/types";

const p50 = [112, 110, 113, 109, 111, 108, 110, 106, 109, 104, 98, 84, 70, 62, 58, 60];
const p95 = [96, 94, 98, 92, 95, 90, 93, 86, 90, 76, 54, 34, 18, 12, 10, 14];
const errorByChannel = [11, 9, 12, 10, 13, 11, 9, 12, 10, 14, 11, 13, 21, 29, 37, 59, 83, 101, 109, 93, 49, 33, 17, 12];

const incidentBadgeTone: Record<Incident["state"], "danger" | "warning" | "success"> = {
  open: "danger",
  monitor: "warning",
  resolved: "success",
};

const incidentLabel: Record<Incident["state"], string> = {
  open: "Open",
  monitor: "Monitor",
  resolved: "Resolved",
};

export default function ChannelsPage() {
  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-7 py-6 pb-10">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-[26px] leading-none font-semibold tracking-tight">
            Channel health
          </h1>
          <span className="text-[13px] text-muted-foreground">
            Real-time rail monitoring · probes every 15s from 4 regions
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm">
            Maintenance window
          </Button>
          <Button size="sm">Declare incident</Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3.5">
        {channelCards.map((c) => (
          <ChannelCard key={c.name} data={c} />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-5">
        <SectionCard padded className="gap-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">Latency — Bangla QR</h2>
            <div className="flex gap-3.5">
              <LegendDot color="var(--teal-400)" label="p50" />
              <LegendDot color="var(--danger)" label="p95" />
            </div>
          </div>
          <DualLineChart
            width={460}
            height={130}
            series={[
              { data: p50, color: "var(--teal-400)" },
              { data: p95, color: "var(--danger)", strokeWidth: 2.5 },
            ]}
          />
          <span className="text-xs text-muted-foreground">
            p95 breached 2,000ms at 13:42 UTC — correlates with NPSB gateway maintenance window
            overrun.
          </span>
        </SectionCard>

        <SectionCard padded className="gap-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">Error rate by channel</h2>
            <span className="text-xs text-muted-foreground">last 6h · 15m buckets</span>
          </div>
          <BarSpark
            width={460}
            height={130}
            data={errorByChannel}
            colorFor={(v) => (v > 45 ? "var(--danger)" : v > 20 ? "var(--warning)" : "var(--teal-200)")}
          />
          <span className="text-xs text-muted-foreground">
            Errors concentrated on Bangla QR (91% of failures). All other rails within 0.3%
            baseline.
          </span>
        </SectionCard>
      </div>

      <div className="grid grid-cols-[1fr_420px] items-start gap-5">
        <SectionCard title="Service incidents" meta="last 30 days">
          {incidents.map((inc) => (
            <div key={inc.id} className="flex items-start gap-3.5 border-b border-border px-5 py-3.5 last:border-0">
              <span
                className={cn(
                  "w-18 shrink-0 rounded-full px-2.5 py-1 text-center text-[10.5px] font-semibold tracking-wide uppercase",
                  incidentBadgeTone[inc.state] === "danger" && "bg-danger-bg text-danger",
                  incidentBadgeTone[inc.state] === "warning" && "bg-warning-bg text-warning",
                  incidentBadgeTone[inc.state] === "success" && "bg-success-bg text-success"
                )}
              >
                {incidentLabel[inc.state]}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[13px] font-semibold">{inc.title}</span>
                <span className="text-xs leading-snug text-muted-foreground">{inc.description}</span>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-0.5">
                <span className="font-mono text-[11.5px] font-medium text-muted-foreground">
                  {inc.id}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {inc.when} · {inc.duration}
                </span>
              </div>
            </div>
          ))}
        </SectionCard>

        <div
          className="flex flex-col gap-3.5 rounded-md p-4.5"
          style={{ background: "var(--teal-950)" }}
        >
          <div className="flex items-center gap-2.25">
            <Route className="size-4" style={{ color: "var(--chartreuse-500)" }} />
            <h2 className="text-[15px] font-semibold text-sidebar-foreground">
              Routing recommendations
            </h2>
          </div>
          <div
            className="flex flex-col gap-1.5 rounded-md border p-3.5"
            style={{ background: "var(--teal-900)", borderColor: "var(--sidebar-border)" }}
          >
            <span className="text-[13px] leading-snug font-semibold text-sidebar-foreground">
              Shift 40% of Bangla QR volume to UnionPay QR
            </span>
            <span className="text-xs leading-relaxed text-sidebar-foreground/75">
              Est. auth-rate recovery +3.8pp · added cost +৳0.20/txn · fallback capacity headroom
              61%
            </span>
            <div className="mt-1.5 flex gap-2">
              <ToastTrigger
                title="Routing change applied"
                description="40% Bangla QR → UnionPay QR (audit logged)"
                className="border-transparent bg-chartreuse-500 text-teal-950 hover:bg-chartreuse-600"
                kind="success"
              >
                Apply routing
              </ToastTrigger>
              <button
                type="button"
                className="rounded-sm px-3 py-1.5 text-xs font-medium text-sidebar-foreground/80 transition-colors hover:bg-white/6"
              >
                Simulate
              </button>
            </div>
          </div>
          <div
            className="flex flex-col gap-1.5 rounded-md border p-3.5"
            style={{ background: "var(--teal-900)", borderColor: "var(--sidebar-border)" }}
          >
            <span className="text-[13px] leading-snug font-semibold text-sidebar-foreground">
              Raise retry backoff on Linkly to 30s
            </span>
            <span className="text-xs leading-relaxed text-sidebar-foreground/75">
              Retry storms adding 12% load during degradation windows · no auth-rate impact
              expected
            </span>
          </div>
          <span className="text-[11px] leading-relaxed text-sidebar-primary/70">
            Recommendations are generated from live probe data and require L2 approval to apply.
          </span>
        </div>
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
      <span className="h-0.75 w-3.5 rounded-sm" style={{ background: color }} />
      {label}
    </span>
  );
}
