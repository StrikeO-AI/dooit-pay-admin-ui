import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/console/section-card";
import { RiskWorkspace } from "@/components/console/risk-workspace";
import { DualLineChart } from "@/components/charts/dual-line-chart";
import { merchants, portfolioStats, totalActiveMerchants } from "@/lib/mock-data";

const fraudIndex = [128, 124, 130, 120, 122, 114, 118, 108, 112, 104, 110, 96, 102, 88, 94, 72, 80, 58, 66, 50];
const chargebackTrend = [142, 144, 140, 143, 138, 141, 136, 139, 134, 137, 132, 136, 130, 133, 128, 131, 126, 129, 124, 126];

export default function RiskPage() {
  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-7 py-6 pb-10">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-[26px] leading-none font-semibold tracking-tight">
            Merchant risk
          </h1>
          <span className="text-[13px] text-muted-foreground">
            {totalActiveMerchants.toLocaleString()} active merchants · risk models refreshed hourly
          </span>
        </div>
        <Button variant="secondary" size="sm">
          Configure rules
        </Button>
      </div>

      <div className="grid grid-cols-[300px_1fr] items-stretch gap-5">
        <div className="grid grid-rows-2 gap-3.5">
          <SectionCard padded className="justify-center gap-2">
            <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Portfolio chargeback ratio
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[28px] leading-none font-semibold">
                {portfolioStats.chargebackRatioPct}%
              </span>
              <span className="text-xs font-semibold text-success">
                ▼ {Math.abs(portfolioStats.chargebackRatioDeltaPp)}pp
              </span>
            </div>
            <span className="text-[11.5px] text-muted-foreground">
              Scheme threshold {portfolioStats.schemeThresholdPct}% · 30d rolling
            </span>
          </SectionCard>
          <SectionCard padded className="justify-center gap-2">
            <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              KYB verification
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[28px] leading-none font-semibold">
                {portfolioStats.kybVerifiedPct}%
              </span>
              <span className="text-xs font-medium text-muted-foreground">verified</span>
            </div>
            <div className="mt-0.5 flex h-1.5 gap-0.5 overflow-hidden rounded-full">
              <div className="bg-chart-2" style={{ flex: 941 }} />
              <div className="bg-warning" style={{ flex: 38 }} />
              <div className="bg-danger" style={{ flex: 21 }} />
            </div>
            <span className="text-[11.5px] text-muted-foreground">
              {portfolioStats.kybPending} pending · {portfolioStats.kybExpiredOrRejected} expired
              or rejected
            </span>
          </SectionCard>
        </div>

        <SectionCard padded className="gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-[15px] font-semibold">Risk trend</h2>
              <span className="text-xs text-muted-foreground">30 days</span>
            </div>
            <div className="flex gap-4">
              <LegendDot color="var(--chartreuse-600)" label="Fraud score index" />
              <LegendDot color="var(--teal-400)" label="Chargeback ratio" />
              <span className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                <span className="h-0 w-3.5 border-t-2 border-dashed border-border" />
                Threshold
              </span>
            </div>
          </div>
          <DualLineChart
            series={[
              { data: fraudIndex, color: "var(--chartreuse-600)" },
              { data: chargebackTrend, color: "var(--teal-400)" },
            ]}
          />
          <span className="text-xs text-muted-foreground">
            Fraud score index up 31% over 30d, driven by card-testing on digital-goods merchants.
            Chargebacks stable, below threshold.
          </span>
        </SectionCard>
      </div>

      <RiskWorkspace merchants={merchants} />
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
