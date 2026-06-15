import type { CallAnalysis } from "@/types";
import { buildNotionStyleSummary } from "@/lib/calls/notion-summary";

export function getCallSummaryMarkdown(analysis: CallAnalysis): string {
  if (analysis.summary.includes("###")) {
    return analysis.summary;
  }
  return buildNotionStyleSummary(analysis);
}

export function formatCallCost(analysis: CallAnalysis): string {
  if (analysis.managerPrice && analysis.budget && analysis.managerPrice !== analysis.budget) {
    return `${analysis.managerPrice} (бюджет клиента: ${analysis.budget})`;
  }
  return analysis.managerPrice || analysis.budget || "—";
}

/** @deprecated Use getCallSummaryMarkdown for display */
export function buildCallSummaryText(analysis: CallAnalysis): string {
  return getCallSummaryMarkdown(analysis);
}
