import type {
  BlockType,
  ContentBlock,
  ContentCard,
  Employee,
  LibraryMediaAsset,
  LibraryStage,
  PaymentScheduleFormat,
  ProposalStage,
  ProposalType,
  ServiceTemplate,
  TemplateSection,
  TemplateVariant,
  TextCpStructureBlock,
  WizardSection,
  WorkFormat,
} from "@/types";
import { DEFAULT_SECTIONS, normalizeWizardSections } from "@/types";
import { getTeamIdsForProposalType } from "@/lib/proposals/team-templates";
import { libraryStageToProposalStage } from "@/lib/proposals/library-stage";
import { generateId } from "@/lib/store-utils";
import type { WizardState } from "@/stores/proposal-wizard-store";
import { DEFAULT_TEMPLATE_ICON, resolveTemplateIconId } from "@/lib/proposals/template-icons";
import {
  DEFAULT_TEXT_CP_BLOCKS,
  DEFAULT_TEXT_CP_GENERATION_PROMPT,
  resolveTextCpBlocksFromTemplate,
} from "@/lib/proposals/text-cp-structure";
import { cloneTextCpBlocksFromVariantContent } from "@/lib/library/content-text-variant";
import { resolvePaymentScheduleFormatFromLegacy, defaultWorkStartDate } from "@/lib/proposals/payment-schedule";
import { computeBlockMetrics } from "@/lib/proposals/stage-blocks";
import { sumStageDays } from "@/lib/proposals/stage-pricing";
import {
  resolveServiceTemplateVariants,
  wizardVariantToTemplateVariant,
  templateVariantToWizardVariant,
  countVariantStages,
  getVariantStageBlocks,
} from "@/lib/proposals/template-variants";
import {
  flattenStageBlocks,
  calcStageBlocksTotals,
  syncActiveBlockStages,
  templateStageBlockToWizard,
  type WizardStageBlock,
  type WizardTemplateVariant,
} from "@/lib/proposals/stage-blocks";
import { resolveContentBlockPayload } from "@/lib/library/content-combo";

const WORK_FORMAT_BY_TYPE: Record<ProposalType, WorkFormat> = {
  design: "design_first",
  development: "standard",
  design_development: "exact_estimate",
  other: "custom",
};

/** Section types that can reference a library content block */
export { LIBRARY_CONTENT_BLOCK_SECTION_TYPES as TEMPLATE_CONTENT_SECTION_TYPES } from "@/lib/library/content-block-section-types";

export function createDefaultTemplateSections(): TemplateSection[] {
  return DEFAULT_SECTIONS.map((section, order) => ({
    type: section.type,
    title: section.title,
    enabled: true,
    order,
  }));
}

export function createEmptyServiceTemplate(
  paymentScheduleFormat: PaymentScheduleFormat = "fifty_fifty"
): Omit<ServiceTemplate, "id"> {
  return {
    name: "",
    type: "design_development",
    workFormat: "exact_estimate",
    description: "",
    icon: DEFAULT_TEMPLATE_ICON,
    sections: createDefaultTemplateSections(),
    stageIds: [],
    teamIds: getTeamIdsForProposalType("design_development"),
    caseIds: [],
    paymentScheduleId: paymentScheduleFormat === "custom" ? "pay-4" : "pay-1",
    paymentScheduleFormat,
    minCost: 0,
    estimatedWeeks: 8,
  };
}

export function normalizeServiceTemplate(
  template: Partial<ServiceTemplate> & Pick<ServiceTemplate, "id" | "name" | "type">
): ServiceTemplate {
  const type = template.type;
  const legacyBlockTypes = (template as { blockTypes?: BlockType[] }).blockTypes;

  const sections =
    template.sections && template.sections.length > 0
      ? template.sections
      : (legacyBlockTypes ?? DEFAULT_SECTIONS.map((s) => s.type)).map((blockType, order) => {
          const def = DEFAULT_SECTIONS.find((s) => s.type === blockType);
          return {
            type: blockType,
            title: def?.title ?? blockType,
            enabled: true,
            order,
          };
        });

  const result: ServiceTemplate = {
    id: template.id,
    name: template.name,
    type,
    workFormat: template.workFormat ?? WORK_FORMAT_BY_TYPE[type],
    description: template.description ?? "",
    icon: resolveTemplateIconId(template.icon),
    sections: sections.map((section, order) => ({ ...section, order })),
    stageIds: template.stageIds ?? [],
    presetStages: template.presetStages,
    variants: template.variants,
    stageBlocks: template.stageBlocks,
    defaultVariantId: template.defaultVariantId,
    teamIds: template.teamIds ?? getTeamIdsForProposalType(type),
    caseIds: template.caseIds ?? [],
    paymentScheduleId: template.paymentScheduleId ?? "pay-1",
    paymentScheduleFormat:
      template.paymentScheduleFormat ?? resolvePaymentScheduleFormatFromLegacy(template.paymentScheduleId),
    minCost: template.minCost ?? 0,
    estimatedWeeks: template.estimatedWeeks ?? 8,
    stageCostPrecision: template.stageCostPrecision ?? "approximate",
  };

  const variants = resolveServiceTemplateVariants(result);
  if (variants.length > 0) {
    result.minCost = Math.min(...variants.map((variant) => variant.minCost));
    const defaultVariant =
      variants.find((variant) => variant.id === result.defaultVariantId) ?? variants[0];
    result.estimatedWeeks = defaultVariant.estimatedWeeks;
    if (!result.defaultVariantId) {
      result.defaultVariantId = variants[0].id;
    }
  } else if (result.stageIds.length > 0) {
    result.minCost = template.minCost ?? 0;
    result.estimatedWeeks = template.estimatedWeeks ?? 1;
  }

  result.variants = variants.length > 0 ? variants : result.variants;

  return result;
}

export function libraryStagesToProposalStages(
  libraryStages: LibraryStage[],
  stageIds: string[]
): ProposalStage[] {
  return stageIds
    .map((stageId) => libraryStages.find((stage) => stage.id === stageId))
    .filter((stage): stage is LibraryStage => Boolean(stage))
    .map((stage, order) => libraryStageToProposalStage(stage, order));
}

export function templateSectionsToWizardSections(sections: TemplateSection[]): WizardSection[] {
  return normalizeWizardSections(
    [...sections]
      .sort((a, b) => a.order - b.order)
      .map((section, order) => ({
        id: `sec-${section.type}-${order}`,
        type: section.type,
        title: section.title,
        enabled: section.enabled,
        order,
      }))
  );
}

export function buildSectionContentBlockIds(
  template: ServiceTemplate
): Partial<Record<BlockType, string>> {
  const ids: Partial<Record<BlockType, string>> = {};
  for (const section of template.sections) {
    if (section.contentBlockId) {
      ids[section.type] = section.contentBlockId;
    }
  }
  return ids;
}

export function resolveWizardTextCpBlocks(
  template: ServiceTemplate,
  contentBlocks: ContentBlock[]
): TextCpStructureBlock[] {
  const textSection = template.sections.find(
    (section) => section.type === "text" && section.contentBlockId
  );

  if (textSection?.contentBlockId) {
    const linked = contentBlocks.find((block) => block.id === textSection.contentBlockId);
    if (linked) {
      return cloneTextCpBlocksFromVariantContent(linked.defaultContent);
    }
  }

  return resolveTextCpBlocksFromTemplate(template);
}

export function presetStagesToProposalStages(
  presetStages: Omit<ProposalStage, "id">[]
): ProposalStage[] {
  return presetStages.map((stage, order) => ({
    ...stage,
    id: generateId("ps"),
    order,
  }));
}

export function resolveTemplateProposalStages(
  template: ServiceTemplate,
  library: ApplyServiceTemplateInput,
  variantId?: string | null
): ProposalStage[] {
  const normalized = normalizeServiceTemplate(template);
  const variants = resolveServiceTemplateVariants(normalized);

  if (variants.length > 0) {
    const resolvedId = variantId ?? normalized.defaultVariantId ?? variants[0]?.id;
    const selected = variants.find((variant) => variant.id === resolvedId) ?? variants[0];
    const blocks = getVariantStageBlocks(selected);
    if (blocks.length > 0) {
      return flattenStageBlocks(blocks);
    }
  }

  if (normalized.presetStages && normalized.presetStages.length > 0) {
    return presetStagesToProposalStages(normalized.presetStages);
  }
  return libraryStagesToProposalStages(library.stages, normalized.stageIds);
}

export function templateToWizardState(
  template: ServiceTemplate,
  library?: ApplyServiceTemplateInput
): Partial<WizardState> {
  const normalized = normalizeServiceTemplate(template);
  const resolvedVariants = resolveServiceTemplateVariants(normalized);
  const templateVariants: WizardTemplateVariant[] = resolvedVariants.map(templateVariantToWizardVariant);
  const activeVariant = templateVariants[0];
  const activeBlock = activeVariant?.stageBlocks[0];
  const pricingStages = library
    ? resolveTemplateProposalStages(normalized, library, normalized.defaultVariantId)
    : activeBlock?.stages ?? [];
  const activeVariantTotals = activeVariant
    ? calcStageBlocksTotals(activeVariant.stageBlocks)
    : { totalCost: normalized.minCost, estimatedWeeks: normalized.estimatedWeeks, totalDays: 0, allStages: [] };

  const sectionContentByType = library
    ? buildSectionContentFromTemplate(
        normalized,
        library.contentBlocks,
        library.contentCards,
        library.mediaAssets ?? []
      )
    : {};

  return {
    proposalTitle: normalized.name,
    templateDescription: normalized.description,
    templateIcon: resolveTemplateIconId(normalized.icon),
    proposalType: normalized.type,
    workFormat: normalized.workFormat,
    sections: templateSectionsToWizardSections(normalized.sections),
    templateVariants,
    activeVariantId: activeVariant?.id ?? null,
    selectedVariantId: null,
    stageBlocks: [],
    activeStageBlockId: activeBlock?.id ?? null,
    stages: activeBlock?.stages ?? pricingStages,
    teamIds: normalized.teamIds,
    caseIds: normalized.caseIds,
    paymentScheduleId: normalized.paymentScheduleId,
    sectionContentByType,
    sectionContentBlockIds: buildSectionContentBlockIds(normalized),
    manualTotalCost: activeVariantTotals.totalCost || normalized.minCost,
    manualTotalWeeks: activeVariantTotals.estimatedWeeks || normalized.estimatedWeeks,
    stageCostPrecision: normalized.stageCostPrecision ?? "approximate",
    textCpContentMode: normalized.textCpContentMode ?? "template",
    textCpBlocks: library
      ? resolveWizardTextCpBlocks(normalized, library.contentBlocks)
      : resolveTextCpBlocksFromTemplate(normalized),
    textCpGenerationPrompt: normalized.textCpGenerationPrompt ?? DEFAULT_TEXT_CP_GENERATION_PROMPT,
    paymentScheduleFormat: normalized.paymentScheduleFormat ?? "fifty_fifty",
    generatedBlocks: [],
  };
}

export function wizardStateToServiceTemplate(state: WizardState): Omit<ServiceTemplate, "id"> {
  const variants: TemplateVariant[] = state.templateVariants.map(wizardVariantToTemplateVariant);

  let minCost = 0;
  let estimatedWeeks = 1;

  if (variants.length > 0) {
    minCost = Math.min(...variants.map((variant) => variant.minCost));
    estimatedWeeks = variants[0]?.estimatedWeeks ?? 1;
  }

  const sections: TemplateSection[] = [...state.sections]
    .sort((a, b) => a.order - b.order)
    .map((section, order) => ({
      type: section.type as BlockType,
      title: section.title,
      enabled: section.enabled,
      order,
      contentBlockId: state.sectionContentBlockIds[section.type as BlockType],
    }));

  return {
    name: state.proposalTitle.trim(),
    description: state.templateDescription.trim(),
    icon: resolveTemplateIconId(state.templateIcon),
    type: state.proposalType,
    workFormat: state.workFormat,
    sections,
    stageIds: [],
    variants: variants.length > 0 ? variants : undefined,
    defaultVariantId: variants.length > 0 ? variants[0]?.id : undefined,
    teamIds: state.teamIds,
    caseIds: state.caseIds,
    paymentScheduleFormat: state.paymentScheduleFormat,
    paymentScheduleId: state.paymentScheduleFormat === "custom" ? "pay-4" : "pay-1",
    minCost,
    estimatedWeeks,
    stageCostPrecision: state.stageCostPrecision,
    textCpContentMode: state.textCpContentMode,
    textCpBlocks: state.textCpBlocks.length > 0 ? state.textCpBlocks : DEFAULT_TEXT_CP_BLOCKS,
    textCpGenerationPrompt: state.textCpGenerationPrompt.trim() || undefined,
  };
}

export function getTemplateStageCount(template: ServiceTemplate): number {
  const normalized = normalizeServiceTemplate(template);
  const variants = resolveServiceTemplateVariants(normalized);
  if (variants.length > 0) {
    return Math.max(...variants.map((variant) => countVariantStages(variant)));
  }
  return normalized.presetStages?.length ?? normalized.stageIds.length;
}

export function getTemplateEstimatedCost(
  template: ServiceTemplate,
  libraryStages: LibraryStage[]
): number {
  const normalized = normalizeServiceTemplate(template);
  const variants = resolveServiceTemplateVariants(normalized);
  if (variants.length > 0) {
    return Math.min(...variants.map((variant) => variant.minCost));
  }
  if (normalized.presetStages && normalized.presetStages.length > 0) {
    return normalized.presetStages.reduce((sum, stage) => sum + stage.cost, 0);
  }
  const fromLibrary = estimateTemplateCost(normalized, libraryStages);
  return fromLibrary || normalized.minCost;
}

export function buildSectionContentFromTemplate(
  template: ServiceTemplate,
  contentBlocks: ContentBlock[],
  contentCards: ContentCard[] = [],
  mediaAssets: LibraryMediaAsset[] = []
): Partial<Record<BlockType, Record<string, unknown>>> {
  const contentByType: Partial<Record<BlockType, Record<string, unknown>>> = {};

  for (const section of template.sections) {
    if (!section.enabled || !section.contentBlockId) continue;
    const block = contentBlocks.find((item) => item.id === section.contentBlockId);
    if (block) {
      contentByType[section.type] = resolveContentBlockPayload(block, contentCards, mediaAssets);
    }
  }

  return contentByType;
}

export interface ApplyServiceTemplateInput {
  stages: LibraryStage[];
  employees: Employee[];
  contentBlocks: ContentBlock[];
  contentCards: ContentCard[];
  mediaAssets?: LibraryMediaAsset[];
}

export function applyServiceTemplateToWizard(
  template: ServiceTemplate,
  library: ApplyServiceTemplateInput,
  variantId?: string | null
): Partial<WizardState> {
  const normalized = normalizeServiceTemplate(template);
  const variants = resolveServiceTemplateVariants(normalized);
  const resolvedVariantId = variantId ?? normalized.defaultVariantId ?? variants[0]?.id ?? null;
  const selectedVariant = variants.find((variant) => variant.id === resolvedVariantId) ?? variants[0];

  let stageBlocks: WizardStageBlock[] = selectedVariant
    ? getVariantStageBlocks(selectedVariant)
    : [];
  let stages: ProposalStage[] = [];

  if (stageBlocks.length > 0) {
    stages = stageBlocks[0].stages;
  } else if (normalized.stageIds.length > 0) {
    const libStages = libraryStagesToProposalStages(library.stages, normalized.stageIds);
    if (libStages.length > 0) {
      stageBlocks = [
        {
          id: generateId("sb"),
          name: "Блок 1",
          description: "",
          stages: libStages,
        },
      ];
      stages = libStages;
    }
  }

  const activeBlock = stageBlocks[0];
  const pricingTotals =
    stageBlocks.length > 0
      ? calcStageBlocksTotals(stageBlocks)
      : {
          totalCost: stages.reduce((sum, stage) => sum + stage.cost, 0),
          estimatedWeeks: Math.max(1, Math.round(sumStageDays(stages) / 5)),
          allStages: stages,
        };

  return {
    templateId: normalized.id,
    proposalType: normalized.type,
    workFormat: normalized.workFormat,
    sections: templateSectionsToWizardSections(normalized.sections),
    templateVariants: [],
    activeVariantId: null,
    selectedVariantId: resolvedVariantId,
    stageBlocks,
    activeStageBlockId: activeBlock?.id ?? null,
    stages,
    teamIds: normalized.teamIds,
    caseIds: normalized.caseIds,
    paymentScheduleId: normalized.paymentScheduleId,
    paymentScheduleFormat: normalized.paymentScheduleFormat ?? "fifty_fifty",
    sectionContentByType: buildSectionContentFromTemplate(
      normalized,
      library.contentBlocks,
      library.contentCards,
      library.mediaAssets ?? []
    ),
    pricingMode: pricingTotals.allStages.length > 0 ? "manual" : "ai",
    stageCostCalcMode: "custom",
    stageCostPrecision: normalized.stageCostPrecision ?? "approximate",
    textCpContentMode: normalized.textCpContentMode ?? "template",
    textCpBlocks: library
      ? resolveWizardTextCpBlocks(normalized, library.contentBlocks)
      : resolveTextCpBlocksFromTemplate(normalized),
    textCpGenerationPrompt: normalized.textCpGenerationPrompt ?? DEFAULT_TEXT_CP_GENERATION_PROMPT,
    workStartDate: defaultWorkStartDate(),
    customPaymentRows: [],
    manualTotalCost: pricingTotals.totalCost,
    manualTotalWeeks: Math.max(1, pricingTotals.estimatedWeeks),
    generatedBlocks: [],
  };
}

export function estimateTemplateCost(
  template: Pick<ServiceTemplate, "stageIds">,
  libraryStages: LibraryStage[]
): number {
  return template.stageIds.reduce((sum, stageId) => {
    const stage = libraryStages.find((item) => item.id === stageId);
    return sum + (stage?.cost ?? 0);
  }, 0);
}
