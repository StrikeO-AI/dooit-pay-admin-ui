// Illustrative data for the Operations Console screens. Shapes follow
// Docs/02_DATA_DICTIONARY.md conventions (ULID-style prefixed ids, minor-unit
// money) but the values themselves are mocked for UI development — there is
// no backend wired up yet.

import { crore, lakh } from "./format";
import type {
  ActivityEvent,
  AlertSeverity,
  AmlCase,
  AuditEntry,
  ChannelHealthRow,
  ChannelName,
  ChargebackRecord,
  Incident,
  Kpi,
  KybStatus,
  Merchant,
  Note,
  OpsAlert,
  RiskTier,
  TimelineEvent,
  Tone,
  WebhookAttempt,
  WebhookEvent,
} from "./types";

export const opsKpis: Kpi[] = [
  {
    icon: "arrow-left-right",
    label: "Volume · 24h",
    value: "৳4.82Cr",
    delta: "▲ 6.2%",
    deltaTone: "success",
    sub: "61,240 transactions across 6 rails",
  },
  {
    icon: "circle-check",
    label: "Auth rate",
    value: "96.4%",
    delta: "▼ 0.3pp",
    deltaTone: "danger",
    sub: "Dip driven by Bangla QR timeouts",
  },
  {
    icon: "scale",
    label: "AML cases open",
    value: "23",
    delta: "4 SLA",
    deltaTone: "danger",
    sub: "7 unassigned · oldest 6 days",
  },
  {
    icon: "webhook",
    label: "Webhook failures",
    value: "128",
    delta: "▲ 84",
    deltaTone: "danger",
    sub: "17 in dead-letter queue",
  },
  {
    icon: "bell-ring",
    label: "Open alerts",
    value: "9",
    delta: "2 crit",
    deltaTone: "neutral",
    sub: "6 acknowledged in last hour",
  },
];

export const channelHealth: ChannelHealthRow[] = [
  { name: "Bangla QR", status: "degraded", uptime: "97.2%", p95Ms: 2340, p95Label: "2,340ms", errRate: "4.10%", errTone: "danger", tps: 412 },
  { name: "Alipay", status: "operational", uptime: "99.99%", p95Ms: 384, p95Label: "384ms", errRate: "0.08%", errTone: "neutral", tps: 286 },
  { name: "WeChat Pay", status: "operational", uptime: "99.97%", p95Ms: 441, p95Label: "441ms", errRate: "0.11%", errTone: "neutral", tps: 231 },
  { name: "UnionPay", status: "operational", uptime: "99.98%", p95Ms: 356, p95Label: "356ms", errRate: "0.06%", errTone: "neutral", tps: 198 },
  { name: "Linkly", status: "elevated_errors", uptime: "99.61%", p95Ms: 712, p95Label: "712ms", errRate: "0.42%", errTone: "warning", tps: 164 },
  { name: "Tyro", status: "operational", uptime: "99.95%", p95Ms: 402, p95Label: "402ms", errRate: "0.09%", errTone: "neutral", tps: 141 },
];

export const opsAlerts: OpsAlert[] = [
  { id: "alr_1", severity: "Critical", message: "Bangla QR p95 latency above 2,000ms for 14 minutes", source: "Channel monitor · INC-2231", time: "2m ago" },
  { id: "alr_2", severity: "Critical", message: "Merchant Karim General Traders crossed risk score 90", source: "Risk engine · rule CB-RATIO-002", time: "41m ago" },
  { id: "alr_3", severity: "Warning", message: "Webhook endpoint api.northline.dev failing — 6 consecutive 503s", source: "Delivery service", time: "1h ago" },
  { id: "alr_4", severity: "Warning", message: "Linkly settlement file delayed 22 minutes past cutoff", source: "Reconciliation", time: "2h ago" },
  { id: "alr_5", severity: "Info", message: "AML queue exceeds 20 open cases — consider rebalancing assignments", source: "Case management", time: "3h ago" },
];

export const alertSeverityTone: Record<AlertSeverity, Tone> = {
  Critical: "danger",
  Warning: "warning",
  Info: "info",
};

export const activityFeed: ActivityEvent[] = [
  { id: "ev_1", initials: "NA", tone: "brand", text: "Nadia Ahmed escalated CASE-2939 (Sanctions hit) to L3 review", time: "12m ago" },
  { id: "ev_2", initials: "SY", tone: "neutral", text: "Sam Yuen replayed 41 failed payout.settled webhooks to Northline", time: "28m ago" },
  { id: "ev_3", initials: "SYS", tone: "system", text: "Auto-routing shifted 38% of Bangla QR volume to UnionPay QR", time: "44m ago" },
  { id: "ev_4", initials: "RH", tone: "neutral", text: "Rashed Hossain froze payouts for Novanta Digital Goods", time: "1h ago" },
  { id: "ev_5", initials: "SYS", tone: "system", text: "Risk model v41 deployed — 1,462 merchant scores recomputed", time: "2h ago" },
  { id: "ev_6", initials: "NA", tone: "brand", text: "Nadia Ahmed exported STR filing for CASE-2926", time: "4h ago" },
];

function merchant(m: {
  id: string;
  mid: string;
  mcc: string;
  riskScore: number;
  riskTier: RiskTier;
  kyb: KybStatus;
  sparkline: number[];
  tph: number;
  cb: string;
  cbHigh: boolean;
  flags: string[];
  reviewed: string;
  newCardShare: number;
  onboarded: string;
}): Merchant {
  return {
    id: m.id,
    mid: m.mid,
    mcc: m.mcc,
    riskScore: m.riskScore,
    riskTier: m.riskTier,
    kyb: m.kyb,
    sparkline: m.sparkline,
    transactionsPerHour: m.tph,
    chargebackRatio: m.cb,
    chargebackHigh: m.cbHigh,
    flags: m.flags,
    lastReviewed: m.reviewed,
    newCardShare: m.newCardShare,
    onboarded: m.onboarded,
  };
}

export const merchants: Merchant[] = [
  merchant({ id: "Karim General Traders", mid: "mch_8k2df1", mcc: "MCC 5999", riskScore: 92, riskTier: "critical", kyb: "pending", sparkline: [14, 13, 14, 12, 10, 4, 2], tph: 318, cb: "2.40%", cbHigh: true, flags: ["Card testing", "Geo anomaly"], reviewed: "2d ago", newCardShare: 78, onboarded: "Mar 2025" }),
  merchant({ id: "Novanta Digital Goods", mid: "mch_3nv9a2", mcc: "MCC 5817", riskScore: 87, riskTier: "critical", kyb: "verified", sparkline: [15, 14, 12, 9, 6, 3, 1], tph: 612, cb: "1.10%", cbHigh: true, flags: ["Velocity 6.1×", "Refund loop"], reviewed: "6h ago", newCardShare: 78, onboarded: "Nov 2024" }),
  merchant({ id: "Meghna Mobile Recharge", mid: "mch_7mg4x8", mcc: "MCC 4814", riskScore: 78, riskTier: "high", kyb: "expired", sparkline: [10, 11, 9, 12, 10, 11, 9], tph: 204, cb: "0.61%", cbHigh: false, flags: ["KYB expired"], reviewed: "9d ago", newCardShare: 22, onboarded: "Jan 2025" }),
  merchant({ id: "Orient Freight & Logistics", mid: "mch_2or6b3", mcc: "MCC 4214", riskScore: 71, riskTier: "high", kyb: "verified", sparkline: [12, 10, 13, 9, 11, 8, 10], tph: 38, cb: "0.22%", cbHigh: false, flags: ["Sanctions adjacent"], reviewed: "1d ago", newCardShare: 12, onboarded: "Aug 2024" }),
  merchant({ id: "Dhaka Bazaar Online", mid: "mch_5db1c9", mcc: "MCC 5411", riskScore: 64, riskTier: "high", kyb: "pending", sparkline: [11, 12, 10, 11, 9, 10, 8], tph: 96, cb: "0.84%", cbHigh: false, flags: ["CB trending up"], reviewed: "3d ago", newCardShare: 19, onboarded: "Feb 2026" }),
  merchant({ id: "Sundar Silk House", mid: "mch_9ss2e4", mcc: "MCC 5691", riskScore: 47, riskTier: "medium", kyb: "verified", sparkline: [9, 10, 8, 10, 9, 9, 8], tph: 22, cb: "0.31%", cbHigh: false, flags: [], reviewed: "12d ago", newCardShare: 8, onboarded: "May 2024" }),
  merchant({ id: "Padma Tours", mid: "mch_4pt8f7", mcc: "MCC 4722", riskScore: 39, riskTier: "medium", kyb: "verified", sparkline: [10, 9, 10, 8, 9, 8, 9], tph: 14, cb: "0.18%", cbHigh: false, flags: [], reviewed: "8d ago", newCardShare: 6, onboarded: "Jul 2024" }),
  merchant({ id: "Northline Retail Group", mid: "mch_1nr3g5", mcc: "MCC 5311", riskScore: 24, riskTier: "low", kyb: "verified", sparkline: [9, 9, 8, 9, 8, 9, 8], tph: 141, cb: "0.09%", cbHigh: false, flags: [], reviewed: "15d ago", newCardShare: 4, onboarded: "Oct 2023" }),
];

export const chargebacksByMerchant: Record<string, ChargebackRecord[]> = {
  "Karim General Traders": [
    { ref: "txn_9f2ka", reason: "Fraud — card absent", amount: lakh(0.0206), when: "2d ago" },
    { ref: "txn_8xm31", reason: "Goods not received", amount: lakh(0.059), when: "4d ago" },
    { ref: "txn_7pq88", reason: "Fraud — card absent", amount: lakh(0.00482), when: "5d ago" },
  ],
};

export const defaultChargebacks: ChargebackRecord[] = [
  { ref: "txn_9f2ka", reason: "Fraud — card absent", amount: lakh(0.0206), when: "2d ago" },
  { ref: "txn_8xm31", reason: "Goods not received", amount: lakh(0.059), when: "4d ago" },
  { ref: "txn_7pq88", reason: "Fraud — card absent", amount: lakh(0.00482), when: "5d ago" },
];

export const amlCases: AmlCase[] = [
  { id: "CASE-2941", subject: "Karim General Traders", merchantId: "mch_8k2df1", typology: "Structuring", amountAtRisk: lakh(59.2), riskTone: "high", slaLabel: "2h left", slaTone: "danger", assigneeInitials: "NA", opened: "18 Jun 2026", flaggedTxns: 12, alertsRolledUp: 4 },
  { id: "CASE-2939", subject: "Orient Freight & Logistics", merchantId: "mch_2or6b3", typology: "Sanctions hit", amountAtRisk: lakh(23.1), riskTone: "high", slaLabel: "9h left", slaTone: "warning", assigneeInitials: "RH", opened: "17 Jun 2026", flaggedTxns: 3, alertsRolledUp: 2 },
  { id: "CASE-2934", subject: "Novanta Digital Goods", merchantId: "mch_3nv9a2", typology: "Rapid movement", amountAtRisk: lakh(106.45), riskTone: "high", slaLabel: "2d left", slaTone: "neutral", assigneeInitials: "NA", opened: "15 Jun 2026", flaggedTxns: 28, alertsRolledUp: 6 },
  { id: "CASE-2931", subject: "Meghna Mobile Recharge", merchantId: "mch_7mg4x8", typology: "Smurfing", amountAtRisk: lakh(15.9), riskTone: "med", slaLabel: "3d left", slaTone: "neutral", assigneeInitials: "—", opened: "14 Jun 2026", flaggedTxns: 44, alertsRolledUp: 3 },
  { id: "CASE-2928", subject: "Dhaka Bazaar Online", merchantId: "mch_5db1c9", typology: "Round-tripping", amountAtRisk: lakh(9.15), riskTone: "med", slaLabel: "4d left", slaTone: "neutral", assigneeInitials: "SY", opened: "13 Jun 2026", flaggedTxns: 9, alertsRolledUp: 2 },
  { id: "CASE-2926", subject: "Padma Tours", merchantId: "mch_4pt8f7", typology: "High-risk geo", amountAtRisk: lakh(4.95), riskTone: "med", slaLabel: "5d left", slaTone: "neutral", assigneeInitials: "—", opened: "12 Jun 2026", flaggedTxns: 5, alertsRolledUp: 1 },
];

export const timelineByCase: Record<string, TimelineEvent[]> = {
  "CASE-2941": [
    { id: "t1", kind: "flag", title: "Velocity rule triggered — case opened", time: "18 Jun · 09:14", description: "12 inbound transfers within 48h, each ৳9,40,000–৳9,85,000 — just under the ৳10,00,000 reporting threshold.", ref: "rule VEL-THRESH-004 · alert alr_55201" },
    { id: "t2", kind: "txn-in", title: "Inbound transfer flagged", amount: lakh(5.86), time: "18 Jun · 08:52", description: "From Chandpur Agro Ltd — entity registered 11 days before first transfer.", ref: "txn_2ka91m" },
    { id: "t3", kind: "txn-in", title: "Inbound transfer flagged", amount: lakh(5.77), time: "18 Jun · 06:17", description: "From Chandpur Agro Ltd — 4th transfer from this counterparty in 24h.", ref: "txn_2ka88f" },
    { id: "t4", kind: "txn-out", title: "Outbound payout — held", amount: lakh(17.4), time: "17 Jun · 22:03", description: "Payout to newly-added settlement account blocked pending case disposition.", ref: "po_88con2" },
    { id: "t5", kind: "doc", title: "Evidence attached — bank statements", time: "17 Jun · 16:40", description: "3 months of settlement statements pulled via open-banking consent. 2 counterparty accounts share a registered address.", ref: "ev_2941_03 · 4 files" },
    { id: "t6", kind: "system", title: "UBO registry lookup requested", time: "17 Jun · 09:41", description: "Beneficial-ownership query sent to RJSC registry — response pending." },
    { id: "t7", kind: "system", title: "Case assigned to Nadia Ahmed", time: "16 Jun · 11:02", description: "Auto-assigned by round-robin within L2 risk-operations pod." },
  ],
};

export const defaultTimeline: TimelineEvent[] = timelineByCase["CASE-2941"];

export const auditByCase: Record<string, AuditEntry[]> = {
  "CASE-2941": [
    { id: "a1", icon: "user-plus", text: "Case reassigned RH → NA", meta: "16 Jun 11:02 · by system" },
    { id: "a2", icon: "download", text: "Evidence bundle exported", meta: "17 Jun 16:44 · by rashed.h" },
    { id: "a3", icon: "shield", text: "Payout hold applied to po_88con2", meta: "17 Jun 22:03 · by nadia.a" },
    { id: "a4", icon: "file-text", text: "Note added (visible: compliance)", meta: "18 Jun 09:41 · by nadia.a" },
    { id: "a5", icon: "eye", text: "Case viewed", meta: "18 Jun 10:15 · by lena.k (L3)" },
  ],
};

export const defaultAudit: AuditEntry[] = auditByCase["CASE-2941"];

export const notesByCase: Record<string, Note[]> = {
  "CASE-2941": [
    { id: "n1", initials: "RH", author: "Rashed Hossain", time: "Yesterday 18:12", body: "12 deposits within 48h, each just under the 10,00,000 BDT reporting threshold. Counterparties resolve to 3 shell entities registered on the same date. Recommending escalation review before disposition." },
    { id: "n2", initials: "NA", author: "Nadia Ahmed", time: "Today 09:41", body: "Requested beneficial-ownership docs from merchant. UBO registry lookup pending — holding disposition until it returns." },
  ],
};

export const defaultNotes: Note[] = notesByCase["CASE-2941"];

export type ChannelCard = {
  name: ChannelName;
  status: "Degraded" | "Operational" | "Elevated errors";
  tone: Tone;
  alert: boolean;
  sparkline: number[];
  uptime: string;
  p95Label: string;
  latTone: "success" | "warning" | "danger";
  errRate: string;
  errTone: "success" | "warning" | "danger";
  heat: ("ok" | "warn" | "bad")[];
};

function heatFromPattern(pattern: string): ("ok" | "warn" | "bad")[] {
  return pattern.split("").map((ch) => (ch === "x" ? "bad" : ch === "w" ? "warn" : "ok"));
}

export const channelCards: ChannelCard[] = [
  { name: "Bangla QR", status: "Degraded", tone: "danger", alert: true, sparkline: [34, 33, 35, 32, 34, 30, 32, 28, 30, 22, 14, 8, 5, 7], uptime: "97.20%", p95Label: "2,340ms", latTone: "danger", errRate: "4.10%", errTone: "danger", heat: heatFromPattern("oooooooooooooooooooooowwxxxxxx") },
  { name: "Alipay", status: "Operational", tone: "success", alert: false, sparkline: [28, 27, 29, 26, 28, 27, 28, 26, 27, 28, 26, 27, 26, 27], uptime: "99.99%", p95Label: "384ms", latTone: "success", errRate: "0.08%", errTone: "success", heat: heatFromPattern("oooooooooooooooooooooooooooooo") },
  { name: "WeChat Pay", status: "Operational", tone: "success", alert: false, sparkline: [29, 28, 30, 27, 29, 28, 29, 27, 28, 29, 27, 28, 27, 28], uptime: "99.97%", p95Label: "441ms", latTone: "success", errRate: "0.11%", errTone: "success", heat: heatFromPattern("ooooooooooooowooooooooooooooooo") },
  { name: "UnionPay", status: "Operational", tone: "success", alert: false, sparkline: [27, 26, 28, 25, 27, 26, 27, 25, 26, 27, 25, 26, 25, 26], uptime: "99.98%", p95Label: "356ms", latTone: "success", errRate: "0.06%", errTone: "success", heat: heatFromPattern("oooooooooooooooooooooooooooooo") },
  { name: "Linkly", status: "Elevated errors", tone: "warning", alert: false, sparkline: [30, 29, 31, 28, 30, 27, 29, 25, 28, 24, 26, 22, 25, 23], uptime: "99.61%", p95Label: "712ms", latTone: "warning", errRate: "0.42%", errTone: "warning", heat: heatFromPattern("ooooooowoooooooooowoooooowwooo") },
  { name: "Tyro", status: "Operational", tone: "success", alert: false, sparkline: [28, 27, 29, 26, 28, 27, 28, 26, 27, 28, 26, 27, 26, 27], uptime: "99.95%", p95Label: "402ms", latTone: "success", errRate: "0.09%", errTone: "success", heat: heatFromPattern("oooooooooooooooooooowoooooooooo") },
];

export const incidents: Incident[] = [
  { id: "INC-2231", state: "open", title: "Bangla QR — elevated gateway timeouts", description: "NPSB maintenance window overran; failover engaged, auto-routing 38% of volume to UnionPay QR.", when: "Today 13:42", duration: "ongoing 1h 12m" },
  { id: "INC-2229", state: "monitor", title: "Linkly — intermittent 5xx on settlement API", description: "Vendor confirmed capacity issue on their side; retries succeeding on 2nd attempt.", when: "Today 09:10", duration: "ongoing 5h" },
  { id: "INC-2224", state: "resolved", title: "WeChat Pay — certificate rotation caused auth failures", description: "11 minutes of failed auths during cert swap; retried automatically, no merchant impact.", when: "2d ago", duration: "11m" },
  { id: "INC-2219", state: "resolved", title: "Tyro — degraded latency during vendor deploy", description: "p95 rose to 1.1s for 24 minutes; no error-rate impact.", when: "6d ago", duration: "24m" },
];

export const webhookEvents: WebhookEvent[] = [
  { id: "evt_9f2ka0m3", type: "payout.settled", endpoint: "api.northline.dev/hooks", status: "Failing", tone: "danger", attempts: "6 / 8", last: "4m ago", failing: true },
  { id: "evt_9f2jx8w1", type: "payout.settled", endpoint: "api.northline.dev/hooks", status: "Failing", tone: "danger", attempts: "6 / 8", last: "4m ago", failing: true },
  { id: "evt_9f2hu2q7", type: "charge.disputed", endpoint: "hooks.meghna.app/v2", status: "Dead-letter", tone: "neutral", attempts: "8 / 8", last: "2h ago", failing: true },
  { id: "evt_9f2gt5r2", type: "payment.captured", endpoint: "api.dhakabazaar.com/wh", status: "Retrying", tone: "warning", attempts: "3 / 8", last: "11m ago", failing: true },
  { id: "evt_9f2fs1p9", type: "payment.captured", endpoint: "erp.orientfreight.io/cb", status: "Delivered", tone: "success", attempts: "1", last: "18m ago", failing: false },
  { id: "evt_9f2eq7n4", type: "kyb.status_changed", endpoint: "api.northline.dev/hooks", status: "Failing", tone: "danger", attempts: "5 / 8", last: "26m ago", failing: true },
  { id: "evt_9f2dp3m8", type: "payout.created", endpoint: "hooks.padmatours.com", status: "Delivered", tone: "success", attempts: "2", last: "31m ago", failing: false },
  { id: "evt_9f2cn9k1", type: "charge.refunded", endpoint: "api.novanta.gg/events", status: "Delivered", tone: "success", attempts: "1", last: "44m ago", failing: false },
  { id: "evt_9f2bm5j6", type: "charge.disputed", endpoint: "hooks.meghna.app/v2", status: "Dead-letter", tone: "neutral", attempts: "8 / 8", last: "3h ago", failing: true },
];

export function webhookAttemptsFor(event: WebhookEvent): WebhookAttempt[] {
  if (!event.failing) {
    return [{ label: "Attempt 1", outcome: "ok", code: "200", note: "Delivered · 184ms · signature verified", time: "14:02:11" }];
  }
  return [
    { label: "Attempt 1", outcome: "fail", code: "503", note: "Service unavailable · 1,204ms", time: "14:02:11" },
    { label: "Attempt 2", outcome: "fail", code: "503", note: "Service unavailable · backoff 1m", time: "14:03:12" },
    { label: "Attempt 3", outcome: "fail", code: "503", note: "Service unavailable · backoff 2m", time: "14:05:13" },
    { label: "Attempt 4", outcome: "fail", code: "503", note: "Service unavailable · backoff 4m", time: "14:09:14" },
    { label: "Attempt 5", outcome: "fail", code: "TMT", note: "Timeout after 30,000ms · backoff 8m", time: "14:17:15" },
    { label: "Attempt 6", outcome: "fail", code: "503", note: "Service unavailable · backoff 16m", time: "14:33:16" },
  ];
}

export function webhookRequestBody(event: WebhookEvent): string {
  return `POST /hooks HTTP/1.1
Host: ${event.endpoint.split("/")[0]}
Dooit-Signature: t=1783100531,v1=5f8a…c21e
Dooit-Event-Id: ${event.id}
Content-Type: application/json

{
  "id": "${event.id}",
  "type": "${event.type}",
  "created": "2026-07-10T14:02:11Z",
  "livemode": true,
  "data": {
    "payout_id": "po_77mns4",
    "amount_minor": 184200000,
    "currency": "BDT",
    "merchant": "mch_1nr3g5",
    "rail": "bangla_qr",
    "status": "settled"
  }
}`;
}

export function webhookResponseBody(event: WebhookEvent): string {
  return event.failing
    ? `HTTP/1.1 503 Service Unavailable
Date: Fri, 10 Jul 2026 14:33:16 GMT
Retry-After: 120
Content-Type: application/json

{
  "error": "upstream_unavailable",
  "message": "Worker pool exhausted, try again later",
  "request_id": "nl_req_88f2a1"
}`
    : `HTTP/1.1 200 OK
Date: Fri, 10 Jul 2026 14:02:11 GMT
Content-Type: application/json

{ "received": true }`;
}

// Nav badge counts — illustrative totals for the full underlying queues
// (the arrays above only hold a representative page of each).
export const merchantsNeedingReviewCount = 9;
export const openAmlCaseCount = 23;
export const deadLetterCount = 17;

// Portfolio-wide aggregates (the `merchants` array above is only the
// flagged/high-risk slice, not the full active book).
export const totalActiveMerchants = 1462;
export const flaggedMerchantsTotal = 76;

export const riskDistribution = { low: 1204, medium: 182, high: 62, critical: 14 };

export const portfolioStats = {
  chargebackRatioPct: 0.42,
  chargebackRatioDeltaPp: -0.05,
  schemeThresholdPct: 0.9,
  kybVerifiedPct: 94.1,
  kybPending: 38,
  kybExpiredOrRejected: 21,
};

export const amlQueueStats = { open: 23, slaBreach: 4, unassigned: 7 };

export { crore, lakh };
