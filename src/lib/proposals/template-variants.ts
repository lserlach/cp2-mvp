import type { ProposalStage, ServiceTemplate, TemplateVariant } from "@/types";
import { generateId } from "@/lib/store-utils";
import {
  calcStageBlocksTotals,
  computeBlockMetrics,
  templateStageBlockToWizard,
  wizardStageBlockToTemplate,
  type TemplateStageBlock,
  type WizardStageBlock,
  type WizardTemplateVariant,
} from "@/lib/proposals/stage-blocks";

export type { WizardStageBlock, WizardTemplateVariant } from "@/lib/proposals/stage-blocks";
export {
  syncActiveBlockStages as syncActiveVariantStages,
  createEmptyStageBlock as createEmptyWizardVariant,
  createEmptyTemplateVariant,
  computeBlockMetrics as computeVariantMetrics,
  flattenStageBlocks,
  calcStageBlocksTotals,
} from "@/lib/proposals/stage-blocks";

export function normalizeTemplateVariant(variant: TemplateVariant): TemplateVariant {
  if (variant.stageBlocks && variant.stageBlocks.length > 0) {
    const totals = calcStageBlocksTotals(
      variant.stageBlocks.map((block) => templateStageBlockToWizard(block))
    );
    return {
      ...variant,
      minCost: totals.totalCost,
      estimatedWeeks: totals.estimatedWeeks,
    };
  }

  if (variant.stages && variant.stages.length > 0) {
    const stageBlocks: TemplateStageBlock[] = [
      {
        id: `${variant.id}-block-main`,
        name: "Блок 1",
        stages: variant.stages,
      },
    ];
    const metrics = computeBlockMetrics(variant.stages);
    return {
      ...variant,
      stageBlocks,
      minCost: metrics.minCost,
      estimatedWeeks: metrics.estimatedWeeks,
    };
  }

  return {
    ...variant,
    stageBlocks: variant.stageBlocks ?? [],
    minCost: variant.minCost ?? 0,
    estimatedWeeks: variant.estimatedWeeks ?? 1,
  };
}

export function wizardVariantToTemplateVariant(variant: WizardTemplateVariant): TemplateVariant {
  const stageBlocks = variant.stageBlocks.map(wizardStageBlockToTemplate);
  const totals = calcStageBlocksTotals(variant.stageBlocks);
  return {
    id: variant.id,
    name: variant.name,
    description: variant.description.trim() || undefined,
    stageBlocks,
    minCost: totals.totalCost,
    estimatedWeeks: totals.estimatedWeeks,
  };
}

export function templateVariantToWizardVariant(variant: TemplateVariant): WizardTemplateVariant {
  const normalized = normalizeTemplateVariant(variant);
  return {
    id: normalized.id,
    name: normalized.name,
    description: normalized.description ?? "",
    stageBlocks: (normalized.stageBlocks ?? []).map((block) => templateStageBlockToWizard(block)),
  };
}

export function resolveServiceTemplateVariants(template: ServiceTemplate): TemplateVariant[] {
  let variants: TemplateVariant[] = [];

  if (template.variants && template.variants.length > 0) {
    variants = template.variants.map(normalizeTemplateVariant);
  } else if (template.presetStages && template.presetStages.length > 0) {
    variants = [
      normalizeTemplateVariant({
        id: template.defaultVariantId ?? "var-default",
        name: "Базовый",
        stageBlocks: [
          {
            id: `${template.defaultVariantId ?? "var-default"}-block-main`,
            name: "Блок 1",
            stages: template.presetStages,
          },
        ],
        minCost: 0,
        estimatedWeeks: 1,
      }),
    ];
  }

  if (variants.length === 0 && template.stageBlocks && template.stageBlocks.length > 0) {
    variants = [
      normalizeTemplateVariant({
        id: template.defaultVariantId ?? "var-default",
        name: "Базовый",
        stageBlocks: template.stageBlocks,
        minCost: 0,
        estimatedWeeks: 1,
      }),
    ];
  }

  return variants;
}

export function getVariantStageBlocks(variant: TemplateVariant): WizardStageBlock[] {
  return normalizeTemplateVariant(variant).stageBlocks.map((block) => templateStageBlockToWizard(block));
}

export function getTemplateVariantCount(template: ServiceTemplate): number {
  const variants = resolveServiceTemplateVariants(template);
  if (variants.length > 0) return variants.length;
  return template.stageIds.length > 0 ? 1 : 0;
}

export function getTemplateMinCost(template: ServiceTemplate, libraryFallback = 0): number {
  const variants = resolveServiceTemplateVariants(template);
  if (variants.length > 0) {
    return Math.min(...variants.map((variant) => variant.minCost));
  }
  return template.minCost || libraryFallback;
}

export function getTemplateMinWeeks(template: ServiceTemplate): number {
  const variants = resolveServiceTemplateVariants(template);
  if (variants.length > 0) {
    const defaultVariant =
      variants.find((variant) => variant.id === template.defaultVariantId) ?? variants[0];
    return defaultVariant.estimatedWeeks;
  }
  return template.estimatedWeeks;
}

export function countVariantStages(variant: TemplateVariant): number {
  return normalizeTemplateVariant(variant).stageBlocks.reduce(
    (sum, block) => sum + block.stages.length,
    0
  );
}

export function createWizardStageBlockFromStages(
  name: string,
  stages: ProposalStage[]
): WizardStageBlock {
  return {
    id: generateId("sb"),
    name,
    description: "",
    stages: stages.map((stage, order) => ({ ...stage, id: generateId("ps"), order })),
  };
}
