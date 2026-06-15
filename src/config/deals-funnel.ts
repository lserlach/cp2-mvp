import { DEAL_FUNNEL_ORDER, DEAL_STATUS_LABELS, type DealStatus } from "@/types";

export type DealFunnelColumnTone = "progress" | "negative";

const NEGATIVE_DEAL_STATUSES: DealStatus[] = [
  "not_lead",
  "drop_after_qualification",
  "drop_after_discussion",
  "lost",
];

export function getDealFunnelColumnTone(status: DealStatus): DealFunnelColumnTone {
  return NEGATIVE_DEAL_STATUSES.includes(status) ? "negative" : "progress";
}

export interface DealFunnelColumn {
  id: DealStatus;
  label: string;
  tone: DealFunnelColumnTone;
}

export const DEAL_FUNNEL_COLUMNS: DealFunnelColumn[] = DEAL_FUNNEL_ORDER.map((id) => ({
  id,
  label: DEAL_STATUS_LABELS[id],
  tone: getDealFunnelColumnTone(id),
}));

/** Pipeline statuses shown on dashboard (excludes closed and drop columns) */
export const ACTIVE_DEAL_FUNNEL_ORDER: DealStatus[] = [
  "primary_contact",
  "lead_qualification",
  "discussion",
  "call_scheduled",
  "proposal_sent",
  "negotiation",
];

export const ACTIVE_DEAL_FUNNEL_COLUMNS: DealFunnelColumn[] = ACTIVE_DEAL_FUNNEL_ORDER.map(
  (id) => ({
    id,
    label: DEAL_STATUS_LABELS[id],
    tone: getDealFunnelColumnTone(id),
  })
);

export function isActiveDealStatus(status: DealStatus): boolean {
  return ACTIVE_DEAL_FUNNEL_ORDER.includes(status);
}
