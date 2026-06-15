import type { Deal } from "@/types";

/** Secondary line: company / client name. */
export function getDealContactLabel(deal: Pick<Deal, "clientName">): string {
  return deal.clientName;
}

/** Primary deal title (Amo-style deal name). */
export function getDealTitleLabel(deal: Pick<Deal, "projectName">): string {
  return deal.projectName;
}

/** Compact label for selects and command palette. */
export function formatDealOptionLabel(deal: Pick<Deal, "clientName" | "projectName">): string {
  return `${deal.projectName} · ${deal.clientName}`;
}

/** Searchable text for deals. */
export function getDealSearchText(deal: Pick<Deal, "clientName" | "projectName">): string {
  return `${deal.projectName} ${deal.clientName}`;
}
