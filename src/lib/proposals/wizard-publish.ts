import {
  buildProposalBlocksFromWizard,
  syncWizardStagesBeforeSave,
} from "@/lib/proposals/wizard-blocks";
import { useWizardStore, type WizardState } from "@/stores/proposal-wizard-store";

export function saveAndPublishFromWizard(
  wizard: WizardState,
  completedSteps: number[],
  clientName: string
) {
  syncWizardStagesBeforeSave(wizard);
  const currentWizard = useWizardStore.getState();
  const { blocks, allStages, totalCost, subtotal, discount, totalDays, totalWeeks, syncedBlocks } =
    buildProposalBlocksFromWizard(currentWizard, clientName);

  return {
    title: currentWizard.proposalTitle.trim() || "Новое КП",
    clientName,
    blocks,
    stages: allStages,
    teamIds: currentWizard.teamIds,
    caseIds: currentWizard.caseIds,
    paymentScheduleId: currentWizard.paymentScheduleId,
    paymentScheduleFormat: currentWizard.paymentScheduleFormat,
    workStartDate: currentWizard.workStartDate,
    subtotalCost: subtotal,
    discount,
    totalCost,
    totalDurationDays: totalDays,
    totalDurationWeeks: totalWeeks,
    stageCostPrecision: currentWizard.stageCostPrecision,
    stageBlocks: syncedBlocks.map((block) => ({
      id: block.id,
      name: block.name,
      description: block.description,
      stages: block.stages,
    })),
    type: currentWizard.proposalType,
    workFormat: currentWizard.workFormat,
    slug: currentWizard.slug,
    amoUrl: currentWizard.amoUrl.trim() || undefined,
    status: "published" as const,
    publishedAt: new Date().toISOString(),
    wizardCompletedSteps: [...completedSteps, 7],
  };
}

// Re-export for backwards compatibility within the app.
export { buildProposalBlocksFromWizard, syncWizardStagesBeforeSave } from "@/lib/proposals/wizard-blocks";
