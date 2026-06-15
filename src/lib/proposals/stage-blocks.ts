import type { ProposalStage } from "@/types";
import { sumStageDays } from "@/lib/proposals/stage-pricing";
import { generateId } from "@/lib/store-utils";

export interface WizardStageBlock {
  id: string;
  name: string;
  description: string;
  stages: ProposalStage[];
}

export interface WizardTemplateVariant {
  id: string;
  name: string;
  description: string;
  stageBlocks: WizardStageBlock[];
}

export interface TemplateStageBlock {
  id: string;
  name: string;
  description?: string;
  stages: Omit<ProposalStage, "id">[];
}

export function computeBlockMetrics(stages: Array<Pick<ProposalStage, "cost" | "durationDays" | "durationWeeks">>) {
  const minCost = stages.reduce((sum, stage) => sum + stage.cost, 0);
  const totalDays = sumStageDays(stages as ProposalStage[]);
  const estimatedWeeks = Math.max(1, Math.round(totalDays / 5));
  return { minCost, estimatedWeeks, totalDays };
}

export function syncActiveBlockStages(
  stageBlocks: WizardStageBlock[],
  activeStageBlockId: string | null,
  stages: ProposalStage[]
): WizardStageBlock[] {
  if (!activeStageBlockId) return stageBlocks;
  return stageBlocks.map((block) =>
    block.id === activeStageBlockId ? { ...block, stages } : block
  );
}

export function createEmptyTemplateVariant(name: string): WizardTemplateVariant {
  return {
    id: generateId("var"),
    name,
    description: "",
    stageBlocks: [],
  };
}

export function syncActiveVariantBlocks(
  variants: WizardTemplateVariant[],
  activeVariantId: string | null,
  activeStageBlockId: string | null,
  stages: ProposalStage[]
): WizardTemplateVariant[] {
  if (!activeVariantId || !activeStageBlockId) return variants;
  return variants.map((variant) =>
    variant.id === activeVariantId
      ? {
          ...variant,
          stageBlocks: syncActiveBlockStages(variant.stageBlocks, activeStageBlockId, stages),
        }
      : variant
  );
}

export function getActiveVariantBlock(
  variants: WizardTemplateVariant[],
  activeVariantId: string | null,
  activeStageBlockId: string | null
): WizardStageBlock | undefined {
  const variant = variants.find((item) => item.id === activeVariantId);
  return variant?.stageBlocks.find((block) => block.id === activeStageBlockId);
}

export function calcVariantBlocksTotals(stageBlocks: WizardStageBlock[]) {
  return calcStageBlocksTotals(stageBlocks);
}

export function createEmptyStageBlock(name: string): WizardStageBlock {
  return {
    id: generateId("sb"),
    name,
    description: "",
    stages: [],
  };
}

export function templateStageBlockToWizard(block: TemplateStageBlock): WizardStageBlock {
  return {
    id: block.id,
    name: block.name,
    description: block.description ?? "",
    stages: block.stages.map((stage, order) => ({
      ...stage,
      id: generateId("ps"),
      order,
    })),
  };
}

export function wizardStageBlockToTemplate(block: WizardStageBlock): TemplateStageBlock {
  return {
    id: block.id,
    name: block.name,
    description: block.description.trim() || undefined,
    stages: block.stages.map(({ id: _id, ...stage }) => stage),
  };
}

export function flattenStageBlocks(stageBlocks: WizardStageBlock[]): ProposalStage[] {
  let order = 0;
  const flattened: ProposalStage[] = [];

  for (const block of stageBlocks) {
    for (const stage of block.stages) {
      flattened.push({ ...stage, order: order++ });
    }
  }

  return flattened;
}

export function calcStageBlocksTotals(stageBlocks: WizardStageBlock[]) {
  const allStages = flattenStageBlocks(stageBlocks);
  const totalCost = allStages.reduce((sum, stage) => sum + stage.cost, 0);
  const totalDays = sumStageDays(allStages);
  const estimatedWeeks = Math.max(1, Math.round(totalDays / 5));
  return { totalCost, totalDays, estimatedWeeks, allStages };
}

export function resolveWizardPricingStages(
  stageBlocks: WizardStageBlock[],
  activeStageBlockId: string | null,
  flatStages: ProposalStage[]
) {
  const syncedBlocks = syncActiveBlockStages(stageBlocks, activeStageBlockId, flatStages);
  if (syncedBlocks.length > 0) {
    return calcStageBlocksTotals(syncedBlocks);
  }

  const totalCost = flatStages.reduce((sum, stage) => sum + stage.cost, 0);
  const totalDays = sumStageDays(flatStages);
  const estimatedWeeks = Math.max(1, Math.round(totalDays / 5));
  return { allStages: flatStages, totalCost, totalDays, estimatedWeeks };
}

/** @deprecated use syncActiveBlockStages */
export const syncActiveVariantStages = syncActiveBlockStages;

/** @deprecated use createEmptyStageBlock */
export const createEmptyWizardVariant = createEmptyStageBlock;

/** @deprecated */
export const computeVariantMetrics = computeBlockMetrics;
