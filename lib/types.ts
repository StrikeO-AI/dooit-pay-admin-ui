// Shared domain types for the DooitPay Operations Console.
// Money follows the platform convention (Docs/02_DATA_DICTIONARY.md):
// integer minor units (poisha) + currency code — never floats.

export type Money = {
  amountMinor: number;
  currency: "BDT";
};

export type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "brand";

export type RiskTier = "critical" | "high" | "medium" | "low";

export type KybStatus = "verified" | "pending" | "expired" | "mismatch";

export type ChannelStatus = "operational" | "degraded" | "elevated_errors";

export type ChannelName =
  | "Bangla QR"
  | "Alipay"
  | "WeChat Pay"
  | "UnionPay"
  | "Linkly"
  | "Tyro";

export type Kpi = {
  icon: string;
  label: string;
  value: string;
  delta: string;
  deltaTone: Tone;
  sub: string;
};

export type ChannelHealthRow = {
  name: ChannelName;
  status: ChannelStatus;
  uptime: string;
  p95Ms: number;
  p95Label: string;
  errRate: string;
  errTone: Tone;
  tps: number;
};

export type AlertSeverity = "Critical" | "Warning" | "Info";

export type OpsAlert = {
  id: string;
  severity: AlertSeverity;
  message: string;
  source: string;
  time: string;
};

export type ActivityEvent = {
  id: string;
  initials: string;
  tone: "brand" | "neutral" | "system";
  text: string;
  time: string;
};

export type Merchant = {
  id: string;
  mid: string;
  mcc: string;
  riskScore: number;
  riskTier: RiskTier;
  kyb: KybStatus;
  sparkline: number[];
  transactionsPerHour: number;
  chargebackRatio: string;
  chargebackHigh: boolean;
  flags: string[];
  lastReviewed: string;
  newCardShare: number;
  onboarded: string;
};

export type ChargebackRecord = {
  ref: string;
  reason: string;
  amount: Money;
  when: string;
};

export type AmlTypology =
  | "Structuring"
  | "Sanctions hit"
  | "Rapid movement"
  | "Smurfing"
  | "Round-tripping"
  | "High-risk geo";

export type AmlCase = {
  id: string;
  subject: string;
  merchantId: string;
  typology: AmlTypology;
  amountAtRisk: Money;
  riskTone: "high" | "med";
  slaLabel: string;
  slaTone: Tone;
  assigneeInitials: string;
  opened: string;
  flaggedTxns: number;
  alertsRolledUp: number;
};

export type TimelineEventKind = "txn-in" | "txn-out" | "flag" | "doc" | "system";

export type TimelineEvent = {
  id: string;
  kind: TimelineEventKind;
  title: string;
  amount?: Money;
  time: string;
  description: string;
  ref?: string;
};

export type AuditEntry = {
  id: string;
  icon: string;
  text: string;
  meta: string;
};

export type Note = {
  id: string;
  initials: string;
  author: string;
  time: string;
  body: string;
};

export type IncidentState = "open" | "monitor" | "resolved";

export type Incident = {
  id: string;
  state: IncidentState;
  title: string;
  description: string;
  when: string;
  duration: string;
};

export type WebhookEventStatus = "Failing" | "Dead-letter" | "Retrying" | "Delivered";

export type WebhookEvent = {
  id: string;
  type: string;
  endpoint: string;
  status: WebhookEventStatus;
  tone: Tone;
  attempts: string;
  last: string;
  failing: boolean;
};

export type WebhookAttempt = {
  label: string;
  outcome: "ok" | "fail" | "pending";
  code: string;
  note: string;
  time: string;
};
