import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/console/status-badge";
import { Sparkline } from "@/components/charts/sparkline";
import type { ChannelCard as ChannelCardData } from "@/lib/mock-data";

const heatBg = { ok: "bg-chart-2/60", warn: "bg-warning", bad: "bg-danger" } as const;
const statTone = { success: "text-foreground", warning: "text-warning", danger: "text-danger" } as const;

export function ChannelCard({ data }: { data: ChannelCardData }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-md border bg-card p-4.5 shadow-xs",
        data.alert ? "border-[#eec3c3]" : "border-border"
      )}
    >
      <div className="flex items-center gap-2.5">
        <span className="text-[15px] font-semibold">{data.name}</span>
        <StatusBadge tone={data.tone} dot pulse={data.alert} className="ml-auto">
          {data.status}
        </StatusBadge>
      </div>
      <Sparkline data={data.sparkline} height={44} color={`var(--color-${data.tone})`} />
      <div className="grid grid-cols-3 gap-2">
        <Stat value={data.uptime} label="uptime 30d" />
        <Stat value={data.p95Label} label="p95 latency" tone={data.latTone} />
        <Stat value={data.errRate} label="error rate" tone={data.errTone} />
      </div>
      <div className="flex gap-0.5">
        {data.heat.map((h, i) => (
          <span key={i} className={cn("h-2 flex-1 rounded-sm", heatBg[h])} />
        ))}
      </div>
    </div>
  );
}

function Stat({
  value,
  label,
  tone = "success",
}: {
  value: string;
  label: string;
  tone?: "success" | "warning" | "danger";
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className={cn("font-numeric text-[13px] font-medium", statTone[tone])}>{value}</span>
      <span className="text-[10.5px] text-muted-foreground">{label}</span>
    </div>
  );
}
