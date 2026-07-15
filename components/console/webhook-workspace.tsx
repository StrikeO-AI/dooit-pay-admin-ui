"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Archive, Search, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/console/status-badge";
import { ToastTrigger } from "@/components/console/toast-trigger";
import { deadLetterCount, webhookAttemptsFor, webhookRequestBody, webhookResponseBody } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { WebhookEvent } from "@/lib/types";

type QueueTab = "all" | "failed" | "dlq";

const tabs: { key: QueueTab; label: string }[] = [
  { key: "all", label: "All events" },
  { key: "failed", label: "Failed" },
  { key: "dlq", label: "Dead-letter" },
];

export function WebhookWorkspace({ events }: { events: WebhookEvent[] }) {
  const [tab, setTab] = useState<QueueTab>("failed");
  const [selectedId, setSelectedId] = useState(events[0]?.id);
  const [viewer, setViewer] = useState<"request" | "response">("response");

  const filtered = useMemo(() => {
    if (tab === "failed") return events.filter((e) => e.failing && e.status !== "Dead-letter");
    if (tab === "dlq") return events.filter((e) => e.status === "Dead-letter");
    return events;
  }, [events, tab]);

  const curEvent = events.find((e) => e.id === selectedId) ?? events[0];
  const attempts = webhookAttemptsFor(curEvent);
  const viewerBody = viewer === "request" ? webhookRequestBody(curEvent) : webhookResponseBody(curEvent);
  const viewerMeta =
    viewer === "request"
      ? "signed · 1.2 KB"
      : curEvent.failing
        ? `${attempts[attempts.length - 1]?.code ?? "503"} · attempt ${attempts.length}`
        : "200 · attempt 1";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-4.5 px-7 pt-6">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-display text-[26px] leading-none font-semibold tracking-tight">
              Webhook delivery
            </h1>
            <span className="text-[13px] text-muted-foreground">
              1.24M events delivered in 24h · 99.2% first-attempt success
            </span>
          </div>
          <div className="flex items-center gap-5">
            <HeaderStat value={128} label="failing · 24h" tone="danger" />
            <HeaderStat value={deadLetterCount} label="dead-letter" />
            <HeaderStat value={3} label="failing endpoints" />
            <ToastTrigger
              title="Replaying all failed deliveries"
              description="41 events queued for immediate retry"
              className="h-8 rounded-md px-3.5"
            >
              Replay all failed
            </ToastTrigger>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="inline-flex gap-0.5 rounded-full bg-muted p-1">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  tab === t.key
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="ml-auto flex w-72 items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5">
            <Search className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate text-[13px] text-muted-foreground">
              Filter by event ID or endpoint…
            </span>
          </div>
          <StatusBadge tone="neutral" className="border border-border bg-card normal-case">
            payout.settled
          </StatusBadge>
          <StatusBadge tone="brand" className="normal-case">
            Last 24h
          </StatusBadge>
        </div>
      </div>

      <div className="mt-4 grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_480px] border-t border-border">
        {/* Event log */}
        <div className="overflow-y-auto border-r border-border bg-card">
          <div className="sticky top-0 z-2 grid grid-cols-[1.5fr_1.4fr_1fr_0.6fr_0.9fr] gap-3 border-b border-border bg-card px-6 py-2.5">
            {["Event", "Endpoint", "Status", "Attempts", "Last attempt"].map((h, i) => (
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
          {filtered.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => setSelectedId(e.id)}
              className={cn(
                "grid w-full grid-cols-[1.5fr_1.4fr_1fr_0.6fr_0.9fr] items-center gap-3 border-b border-l-3 border-border px-6 py-2.75 text-left transition-colors hover:bg-muted",
                e.id === curEvent.id ? "border-l-teal-600 bg-teal-50" : "border-l-transparent"
              )}
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate font-mono text-xs font-medium">{e.id}</span>
                <span className="text-[11.5px] text-muted-foreground">{e.type}</span>
              </div>
              <span className="truncate font-mono text-xs text-muted-foreground">{e.endpoint}</span>
              <StatusBadge tone={e.tone}>{e.status}</StatusBadge>
              <span className="font-mono text-xs font-medium text-muted-foreground">
                {e.attempts}
              </span>
              <span className="text-right text-[11.5px] whitespace-nowrap text-muted-foreground">
                {e.last}
              </span>
            </button>
          ))}
          <div className="flex items-center gap-2.5 border-t border-border bg-muted px-6 py-3.5">
            <Archive className="size-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              <strong className="text-foreground">Dead-letter queue:</strong> {deadLetterCount}{" "}
              events exhausted all 8 retry attempts. Retained 14 days, then dropped.
            </span>
            <button className="ml-auto rounded-sm border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground whitespace-nowrap hover:bg-muted">
              View queue
            </button>
          </div>
        </div>

        {/* Detail panel */}
        <div className="flex flex-col gap-4 overflow-y-auto bg-background px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="font-mono text-sm font-semibold">{curEvent.id}</span>
              <span className="text-xs text-muted-foreground">
                {curEvent.type} →{" "}
                <span className="font-mono text-[11.5px]">{curEvent.endpoint}</span>
              </span>
            </div>
            <StatusBadge tone={curEvent.tone} dot>
              {curEvent.status}
            </StatusBadge>
          </div>

          {curEvent.failing && (
            <div className="flex gap-2.5 rounded-md border border-[#eec3c3] bg-danger-bg px-3.5 py-3">
              <Stethoscope className="mt-0.5 size-3.75 shrink-0 text-danger" />
              <span className="text-xs leading-relaxed">
                <strong>Diagnostics:</strong> endpoint returned{" "}
                <span className="font-mono">503</span> for 6 consecutive attempts. TLS handshake
                OK, DNS OK — upstream appears overloaded. Signature header accepted on attempt 1,
                so secret rotation is not the cause.
              </span>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => toast.success(`${curEvent.id} queued for immediate replay`)}
            >
              Replay event
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                navigator.clipboard?.writeText(webhookRequestBody(curEvent)).catch(() => {});
                toast.success("Payload copied to clipboard");
              }}
            >
              Copy payload
            </Button>
            <Button variant="ghost" size="sm">
              Disable endpoint
            </Button>
          </div>

          <div className="flex flex-col gap-0.5 rounded-md border border-border bg-card p-3.5">
            <span className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Delivery timeline · retry history
            </span>
            {attempts.map((a) => (
              <div key={a.label} className="flex items-center gap-2.5 py-1.5">
                <span
                  className={cn(
                    "size-2 shrink-0 rounded-full",
                    a.outcome === "ok" ? "bg-success" : "bg-danger"
                  )}
                />
                <span className="w-17 shrink-0 font-mono text-[11.5px] font-medium">{a.label}</span>
                <span
                  className={cn(
                    "shrink-0 rounded px-1.5 py-0.5 font-mono text-[10.5px] font-semibold",
                    a.outcome === "ok" ? "bg-success-bg text-success" : "bg-danger-bg text-danger"
                  )}
                >
                  {a.code}
                </span>
                <span className="flex-1 text-[11.5px] text-muted-foreground">{a.note}</span>
                <span className="font-mono text-[11px] whitespace-nowrap text-muted-foreground">
                  {a.time}
                </span>
              </div>
            ))}
            {curEvent.failing && (
              <div className="flex items-center gap-2.5 py-1.5 opacity-70">
                <span className="size-2 shrink-0 rounded-full border-[1.5px] border-dashed border-muted-foreground" />
                <span className="w-17 shrink-0 font-mono text-[11.5px] font-medium">
                  Attempt {attempts.length + 1}
                </span>
                <span className="flex-1 text-[11.5px] text-muted-foreground">
                  scheduled · exponential backoff 32m
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">in 18m</span>
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-md border border-border">
            <div className="flex border-b border-border">
              <button
                type="button"
                onClick={() => setViewer("request")}
                className={cn(
                  "border-r border-border px-4 py-2.75 text-xs font-semibold",
                  viewer === "request" ? "bg-muted text-foreground" : "text-muted-foreground"
                )}
              >
                Request
              </button>
              <button
                type="button"
                onClick={() => setViewer("response")}
                className={cn(
                  "border-r border-border px-4 py-2.75 text-xs font-semibold",
                  viewer === "response" ? "bg-muted text-foreground" : "text-muted-foreground"
                )}
              >
                Response
              </button>
              <span className="ml-auto self-center pr-3.5 font-mono text-[11px] text-muted-foreground">
                {viewerMeta}
              </span>
            </div>
            <pre
              className="m-0 overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed whitespace-pre"
              style={{ background: "var(--teal-950)", color: "var(--teal-100)" }}
            >
              {viewerBody}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

function HeaderStat({
  value,
  label,
  tone,
}: {
  value: number;
  label: string;
  tone?: "danger";
}) {
  return (
    <div className="flex flex-col items-end gap-0.5">
      <span className={cn("font-display text-lg leading-none font-semibold", tone === "danger" && "text-danger")}>
        {value}
      </span>
      <span className="text-[11px] text-muted-foreground">{label}</span>
    </div>
  );
}
