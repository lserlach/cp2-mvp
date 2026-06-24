import { defaultWorkStartDate } from "@/lib/proposals/payment-schedule";
import type { CustomPaymentRow } from "@/lib/proposals/payment-schedule";
import type { WizardStageBlock } from "@/lib/proposals/stage-blocks";
import { generateId } from "@/lib/store-utils";
import type { WizardState } from "@/stores/proposal-wizard-store";
import { normalizeWizardSections } from "@/types";
import type { BlockType, Proposal, ProposalBlock } from "@/types";

const CONTENT_SECTION_TYPES: BlockType[] = [
  "why-us",
  "included",
  "special-offer",
  "awards",
  "articles",
  "contacts",
];

function resolveStageBlocks(proposal: Proposal): WizardStageBlock[] {
  if (proposal.stageBlocks?.length) {
    return proposal.stageBlocks.map((block) => ({
      id: block.id,
      name: block.name,
      description: block.description ?? "",
      stages: block.stages,
    }));
  }

  const pricingBlock = proposal.blocks.find((block) => block.type === "pricing" || block.type === "stages");
  const contentStageBlocks = pricingBlock?.content.stageBlocks as WizardStageBlock[] | undefined;
  if (contentStageBlocks?.length) {
    return contentStageBlocks.map((block) => ({
      id: block.id,
      name: block.name,
      description: block.description ?? "",
      stages: block.stages,
    }));
  }

  if (proposal.stages.length > 0) {
    return [
      {
        id: generateId("sb"),
        name: "Блок 1",
        description: "",
        stages: proposal.stages,
      },
    ];
  }

  return [];
}

function extractSectionContent(proposal: Proposal): WizardState["sectionContentByType"] {
  const sectionContentByType: WizardState["sectionContentByType"] = {};

  for (const block of proposal.blocks) {
    const type = block.type as BlockType;
    if (!CONTENT_SECTION_TYPES.includes(type)) continue;
    sectionContentByType[type] = { ...block.content };
  }

  return sectionContentByType;
}

function extractCustomPaymentRows(proposal: Proposal): CustomPaymentRow[] {
  const paymentBlock = proposal.blocks.find((block) => block.type === "payment");
  return (paymentBlock?.content.customRows as CustomPaymentRow[] | undefined) ?? [];
}

function blocksToSections(blocks: ProposalBlock[]): WizardState["sections"] {
  return normalizeWizardSections(
    [...blocks]
      .sort((a, b) => a.order - b.order)
      .map((block, index) => ({
        id: block.id,
        type: block.type,
        title: block.title,
        enabled: block.visible,
        order: index,
      }))
  );
}

export function proposalToWizardState(proposal: Proposal): Partial<WizardState> {
  const sortedBlocks = [...proposal.blocks].sort((a, b) => a.order - b.order);
  const stageBlocks = resolveStageBlocks(proposal);
  const activeStageBlockId = stageBlocks[0]?.id ?? null;
  const discount = proposal.discount;

  return {
    proposalId: proposal.id,
    dealId: proposal.dealId ?? null,
    proposalTitle: proposal.title,
    slug: proposal.slug,
    amoUrl: proposal.amoUrl ?? "",
    proposalType: proposal.type,
    workFormat: proposal.workFormat,
    sections: blocksToSections(sortedBlocks),
    teamIds: proposal.teamIds,
    caseIds: proposal.caseIds,
    paymentScheduleId: proposal.paymentScheduleId ?? "pay-1",
    paymentScheduleFormat: proposal.paymentScheduleFormat ?? "fifty_fifty",
    workStartDate: proposal.workStartDate ?? defaultWorkStartDate(),
    customPaymentRows: extractCustomPaymentRows(proposal),
    stageBlocks,
    activeStageBlockId,
    stages: stageBlocks[0]?.stages ?? proposal.stages,
    stageCostPrecision: proposal.stageCostPrecision ?? "approximate",
    discountEnabled: Boolean(discount && discount.value > 0),
    discountType: discount?.type ?? "percent",
    discountValue: discount?.value ?? 0,
    sectionContentByType: extractSectionContent(proposal),
    generatedBlocks: sortedBlocks,
    analysisFacts: proposal.analysisFacts ?? [],
    currentStep: 9,
  };
}
