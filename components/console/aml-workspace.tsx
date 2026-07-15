"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  Download,
  Eye,
  FileText,
  Flag,
  Lock,
  Search,
  Shield,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/console/status-badge";
import { MoneyText } from "@/components/console/money-text";
import { cn } from "@/lib/utils";
import {
  auditByCase,
  defaultAudit,
  defaultNotes,
  defaultTimeline,
  notesByCase,
  timelineByCase,
} from "@/lib/mock-data";
import type { AmlCase, Note, TimelineEventKind } from "@/lib/types";

type QueueTab = "all" | "mine" | "unassigned" | "overdue";
type TimelineFilter = "all" | "transactions" | "evidence";

const queueTabs: { key: QueueTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "mine", label: "Mine" },
  { key: "unassigned", label: "Unassigned" },
  { key: "overdue", label: "Overdue" },
];

const timelineIcon: Record<TimelineEventKind, { icon: typeof Flag; bg: string; fg: string }> = {
  flag: { icon: Flag, bg: "bg-danger-bg", fg: "text-danger" },
  "txn-in": { icon: ArrowDownLeft, bg: "bg-teal-50", fg: "text-teal-600" },
  "txn-out": { icon: ArrowUpRight, bg: "bg-teal-50", fg: "text-teal-600" },
  doc: { icon: FileText, bg: "bg-warning-bg", fg: "text-warning" },
  system: { icon: Search, bg: "bg-muted", fg: "text-muted-foreground" },
};

export function AmlWorkspace({ cases }: { cases: AmlCase[] }) {
  const [queueTab, setQueueTab] = useState<QueueTab>("all");
  const [selectedId, setSelectedId] = useState(cases[0]?.id);
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilter>("all");
  const [notes, setNotes] = useState<Record<string, Note[]>>(notesByCase);
  const [noteDraft, setNoteDraft] = useState("");

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      if (queueTab === "mine") return c.assigneeInitials === "NA";
      if (queueTab === "unassigned") return c.assigneeInitials === "—";
      if (queueTab === "overdue") return c.slaTone === "danger";
      return true;
    });
  }, [cases, queueTab]);

  const curCase = cases.find((c) => c.id === selectedId) ?? cases[0];
  const timeline = timelineByCase[curCase.id] ?? defaultTimeline;
  const audit = auditByCase[curCase.id] ?? defaultAudit;
  const caseNotes = notes[curCase.id] ?? defaultNotes;

  const filteredTimeline = timeline.filter((t) => {
    if (timelineFilter === "transactions") return t.kind === "txn-in" || t.kind === "txn-out";
    if (timelineFilter === "evidence") return t.kind === "doc";
    return true;
  });

  const addNote = () => {
    if (!noteDraft.trim()) return;
    setNotes((prev) => ({
      ...prev,
      [curCase.id]: [
        ...(prev[curCase.id] ?? defaultNotes),
        {
          id: `n-${Date.now()}`,
          initials: "NA",
          author: "Nadia Ahmed",
          time: "Just now",
          body: noteDraft.trim(),
        },
      ],
    }));
    setNoteDraft("");
    toast.success("Note added", { description: "Visible to compliance team" });
  };

  return (
    <div className="flex min-h-0 flex-1">
      {/* Queue */}
      <div className="flex w-80 shrink-0 flex-col border-r border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border px-4 pt-4.5 pb-3">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-[17px] leading-none font-semibold">
              Investigation queue
            </h1>
            <span className="rounded-full bg-muted px-2 py-1 font-mono text-[11px] font-semibold text-muted-foreground">
              {cases.length}
            </span>
          </div>
          <div className="inline-flex w-fit gap-0.5 rounded-full bg-muted p-1">
            {queueTabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setQueueTab(t.key)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  queueTab === t.key
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
          {filteredCases.map((c) => {
            const active = c.id === curCase.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={cn(
                  "flex w-full flex-col gap-2 rounded-md border px-3.5 py-3 text-left transition-colors",
                  active
                    ? "border-teal-600 bg-teal-50"
                    : "border-border bg-card hover:border-border hover:bg-muted"
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-muted-foreground">
                    {c.id}
                  </span>
                  <StatusBadge tone={c.riskTone === "high" ? "danger" : "warning"}>
                    {c.riskTone === "high" ? "High" : "Med"}
                  </StatusBadge>
                  <span
                    className={cn(
                      "ml-auto text-[10.5px] font-semibold",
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
                <span className="text-left text-[13px] font-semibold text-foreground">
                  {c.subject}
                </span>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-teal-50 px-2 py-1 text-[10.5px] font-medium text-teal-600">
                    {c.typology}
                  </span>
                  <MoneyText value={c.amountAtRisk} className="text-[11px] text-muted-foreground" />
                  <span
                    className={cn(
                      "ml-auto flex size-5 shrink-0 items-center justify-center rounded-full text-[8.5px] font-semibold",
                      c.assigneeInitials === "—"
                        ? "bg-muted text-muted-foreground"
                        : "bg-teal-700 text-teal-100"
                    )}
                  >
                    {c.assigneeInitials}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Workspace */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <div className="flex flex-col gap-3.5 border-b border-border bg-card px-6.5 py-5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-[22px] leading-none font-semibold tracking-tight">
              {curCase.id} · {curCase.subject}
            </h1>
            <StatusBadge tone="warning" dot>
              Under investigation
            </StatusBadge>
            <div className="ml-auto flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  toast.success(`STR filing generated for ${curCase.id}`, {
                    description: "goForms XML ready for BFIU portal",
                  })
                }
              >
                Export STR
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => toast.success(`CTR export queued for ${curCase.id}`)}
              >
                Export CTR
              </Button>
              <span className="h-5.5 w-px bg-border" />
              <Button
                variant="destructive"
                size="sm"
                onClick={() =>
                  toast.error(`${curCase.id} rejected`, {
                    description: "Merchant offboarding initiated",
                  })
                }
              >
                Reject
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  toast.warning(`${curCase.id} escalated to L3 compliance review`)
                }
              >
                Escalate to L3
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() =>
                  toast.success(`${curCase.id} approved & closed`, {
                    description: "Decision recorded to audit log",
                  })
                }
              >
                Approve & close
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-1.75">
              <span className="text-xs text-muted-foreground">Assignee</span>
              <span className="flex items-center gap-1.5 rounded-full border border-border py-1 pr-2.5 pl-1 text-xs font-medium">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-teal-700 text-[9px] font-semibold text-teal-100">
                  {curCase.assigneeInitials}
                </span>
                Nadia Ahmed
                <ChevronDown className="size-3 text-muted-foreground" />
              </span>
            </div>
            <MetaField label="Opened" value={curCase.opened} />
            <MetaField label="SLA" value={curCase.slaLabel} tone="danger" />
            <MetaField label="Amount at risk" value={<MoneyText value={curCase.amountAtRisk} />} mono />
            <MetaField label="Alerts rolled up" value={String(curCase.alertsRolledUp)} mono />
          </div>
        </div>

        <div className="grid grid-cols-[1fr_320px] items-start gap-5 px-6.5 py-5">
          <div className="flex min-w-0 flex-col gap-5">
            <div className="rounded-md border border-border bg-card shadow-xs">
              <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
                <h2 className="text-[15px] font-semibold">Transaction &amp; evidence timeline</h2>
                <div className="flex gap-1.5">
                  {(["all", "transactions", "evidence"] as TimelineFilter[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setTimelineFilter(f)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-[13px] font-medium capitalize transition-colors",
                        timelineFilter === f
                          ? "border-teal-700 bg-teal-50 text-teal-800"
                          : "border-border text-muted-foreground hover:bg-muted"
                      )}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col px-5 py-4.5">
                {filteredTimeline.map((t, i) => {
                  const meta = timelineIcon[t.kind];
                  const Icon = meta.icon;
                  return (
                    <div key={t.id} className="flex gap-3.5">
                      <div className="flex w-6.5 shrink-0 flex-col items-center">
                        <span
                          className={cn(
                            "flex size-6.5 shrink-0 items-center justify-center rounded-full",
                            meta.bg,
                            meta.fg
                          )}
                        >
                          <Icon className="size-3" />
                        </span>
                        {i < filteredTimeline.length - 1 && (
                          <span className="min-h-4.5 w-px flex-1 bg-border" />
                        )}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-1 pb-4">
                        <div className="flex items-baseline gap-2.5">
                          <span className="text-[13px] font-semibold">{t.title}</span>
                          {t.amount && (
                            <MoneyText value={t.amount} className="text-[12.5px] font-medium" />
                          )}
                          <span className="ml-auto text-[11px] whitespace-nowrap text-muted-foreground">
                            {t.time}
                          </span>
                        </div>
                        <span className="text-[12.5px] leading-relaxed text-muted-foreground">
                          {t.description}
                        </span>
                        {t.ref && (
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {t.ref}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-md border border-border bg-card shadow-xs">
              <div className="border-b border-border px-5 py-3.5">
                <h2 className="text-[15px] font-semibold">Internal notes</h2>
              </div>
              <div className="flex flex-col gap-3.5 px-5 py-4">
                {caseNotes.map((n) => (
                  <div key={n.id} className="flex gap-3">
                    <span className="flex size-6.5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-[10px] font-semibold text-teal-700">
                      {n.initials}
                    </span>
                    <div className="flex flex-1 flex-col gap-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-[12.5px] font-semibold">{n.author}</span>
                        <span className="text-[11px] text-muted-foreground">{n.time}</span>
                      </div>
                      <span className="text-[13px] leading-relaxed text-muted-foreground">
                        {n.body}
                      </span>
                    </div>
                  </div>
                ))}
                <div className="flex gap-2.5 border-t border-border pt-3.5">
                  <input
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") addNote();
                    }}
                    placeholder="Add a note — visible to compliance team only"
                    className="flex-1 rounded-md border border-border bg-card px-3 py-2 text-[13px] focus:border-ring focus:ring-3 focus:ring-ring/30 focus:outline-none"
                  />
                  <Button size="sm" onClick={addNote}>
                    Add note
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2.75 rounded-md border border-border bg-card p-4.5 shadow-xs">
              <h2 className="text-sm font-semibold">Case facts</h2>
              <FactRow label="Typology" value={curCase.typology} />
              <FactRow label="Detection rule" value="VEL-THRESH-004" mono />
              <FactRow label="Merchant ID" value={curCase.merchantId} mono />
              <FactRow label="Flagged txns" value={String(curCase.flaggedTxns)} mono />
              <FactRow label="Linked accounts" value="3 counterparties" />
              <FactRow label="Prior cases" value="1 (closed, no action)" />
              <div className="flex items-center gap-2 border-t border-border pt-2.75">
                <Lock className="size-3.25 text-muted-foreground" />
                <span className="text-[11px] leading-snug text-muted-foreground">
                  All actions on this case are recorded to an immutable audit log.
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-0.5 rounded-md border border-border bg-card p-4.5 shadow-xs">
              <h2 className="mb-2.5 text-sm font-semibold">Audit history</h2>
              {audit.map((a) => {
                const iconMap: Record<string, typeof UserPlus> = {
                  "user-plus": UserPlus,
                  download: Download,
                  shield: Shield,
                  "file-text": FileText,
                  eye: Eye,
                };
                const Icon = iconMap[a.icon] ?? Eye;
                return (
                  <div key={a.id} className="flex gap-2.5 border-b border-border py-1.75 last:border-0">
                    <Icon className="mt-0.5 size-3.25 shrink-0 text-muted-foreground" />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-xs text-foreground">{a.text}</span>
                      <span className="font-mono text-[10.5px] text-muted-foreground">
                        {a.meta}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetaField({
  label,
  value,
  mono,
  tone,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  tone?: "danger";
}) {
  return (
    <span className="text-xs text-muted-foreground">
      {label}{" "}
      <span
        className={cn(
          "font-medium text-foreground",
          mono && "font-numeric",
          tone === "danger" && "font-semibold text-danger"
        )}
      >
        {value}
      </span>
    </span>
  );
}

function FactRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-2.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={cn("text-right text-xs font-medium", mono && "font-mono text-[11.5px]")}>
        {value}
      </span>
    </div>
  );
}
