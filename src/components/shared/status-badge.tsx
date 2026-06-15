import { cn } from "@/lib/utils";
import { PROPOSAL_STATUS_LABELS, DEAL_STATUS_LABELS } from "@/types";
import type { ProposalStatus, DealStatus } from "@/types";
import { getDealFunnelColumnTone } from "@/config/deals-funnel";

const proposalColors: Record<ProposalStatus, string> = {
  draft: "bg-gray-100 text-gray-600",
  published: "bg-[var(--accent-light)] text-[var(--accent-blue)]",
};

export function ProposalStatusBadge({ status }: { status: ProposalStatus }) {
  return (
    <span className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium", proposalColors[status])}>
      {PROPOSAL_STATUS_LABELS[status]}
    </span>
  );
}

export function getDealStatusBadgeClassName(status: DealStatus, size: "sm" | "md" = "sm") {
  const tone = getDealFunnelColumnTone(status);
  return cn(
    "inline-flex items-center rounded-[var(--radius-control)] font-medium",
    size === "md" ? "px-3 py-1.5 text-sm" : "px-2 py-0.5 text-xs",
    tone === "negative"
      ? "bg-[var(--error-bg)] text-[var(--error)]"
      : "bg-[var(--accent-light)] text-[var(--accent-blue)]"
  );
}

export function DealStatusBadge({
  status,
  size = "sm",
}: {
  status: DealStatus;
  size?: "sm" | "md";
}) {
  return (
    <span className={getDealStatusBadgeClassName(status, size)}>
      {DEAL_STATUS_LABELS[status]}
    </span>
  );
}
