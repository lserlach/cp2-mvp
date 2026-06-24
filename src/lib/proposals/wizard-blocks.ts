import { resolveTextCpBlockContent } from "@/lib/proposals/text-cp-structure";
import { buildPaymentBlockContent } from "@/lib/proposals/payment-schedule";
import { resolveIncludedContent } from "@/lib/proposals/included-content";
import { resolveSpecialOfferContent } from "@/lib/proposals/special-offer-content";
import { resolveAwardsContent } from "@/lib/proposals/awards-content";
import type { CustomPaymentRow } from "@/lib/proposals/payment-schedule";
import { generateId } from "@/lib/store-utils";
import { calcPricingTotals } from "@/lib/proposals/stage-pricing";
import { resolveWizardPricingStages, syncActiveBlockStages } from "@/lib/proposals/stage-blocks";
import type { useWizardStore } from "@/stores/proposal-wizard-store";
import type { BlockType, PaymentScheduleFormat, ProposalBlock, ProposalDiscount } from "@/types";

type WizardState = ReturnType<typeof useWizardStore.getState>;

export function buildBlocksFromWizard(
  sections: WizardState["sections"],
  stages: WizardState["stages"],
  teamIds: string[],
  caseIds: string[],
  paymentScheduleFormat: PaymentScheduleFormat,
  workStartDate: string,
  customPaymentRows: CustomPaymentRow[],
  sectionContentByType: WizardState["sectionContentByType"],
  totalCost: number,
  subtotalCost: number,
  discountAmount: number,
  discount: ProposalDiscount | null,
  totalDays: number,
  totalWeeks: number,
  stageCostPrecision: WizardState["stageCostPrecision"],
  stageBlocks: WizardState["stageBlocks"],
  clientName: string,
  projectTitle: string,
  textCpBlocks: WizardState["textCpBlocks"]
): ProposalBlock[] {
  return sections
    .filter((section) => section.enabled)
    .sort((a, b) => a.order - b.order)
    .map((section, index) => {
      const type = section.type as BlockType;
      let content: Record<string, unknown> = {};

      if (type === "cover") {
        content = { projectTitle, clientName, subtitle: "Коммерческое предложение" };
      } else if (type === "stages" || type === "pricing") {
        content = {
          totalCost,
          subtotalCost,
          discountAmount,
          discount,
          totalDays,
          totalWeeks,
          stages,
          stageBlocks: stageBlocks.map((block) => ({
            id: block.id,
            name: block.name,
            description: block.description,
            stages: block.stages,
          })),
          stageCostPrecision,
        };
      } else if (type === "payment") {
        content = buildPaymentBlockContent({
          format: paymentScheduleFormat,
          workStartDate,
          stages,
          customRows: customPaymentRows,
        });
      } else if (type === "team") {
        content = { memberIds: teamIds };
      } else if (type === "cases") {
        content = { caseIds };
      } else if (type === "text" && textCpBlocks.length > 0) {
        content = resolveTextCpBlockContent({
          mode: "template",
          blocks: textCpBlocks,
          generationPrompt: "",
          dealId: null,
          clientName,
          projectTitle,
        });
      } else if (type === "included") {
        content = resolveIncludedContent(sectionContentByType.included);
      } else if (type === "special-offer") {
        content = { ...resolveSpecialOfferContent(sectionContentByType["special-offer"]) };
      } else if (type === "awards") {
        content = resolveAwardsContent(sectionContentByType.awards);
      } else if (sectionContentByType[type]) {
        content = { ...sectionContentByType[type] };
      } else {
        content = { text: section.title };
      }

      return {
        id: section.id.startsWith("sec-") ? generateId("block") : section.id,
        type,
        title: section.title,
        content,
        visible: true,
        order: index,
        reviewStatus: "ready" as const,
      };
    });
}

export interface WizardBlocksInput {
  sections: WizardState["sections"];
  stageBlocks: WizardState["stageBlocks"];
  activeStageBlockId: WizardState["activeStageBlockId"];
  stages: WizardState["stages"];
  teamIds: WizardState["teamIds"];
  caseIds: WizardState["caseIds"];
  paymentScheduleFormat: WizardState["paymentScheduleFormat"];
  workStartDate: WizardState["workStartDate"];
  customPaymentRows: WizardState["customPaymentRows"];
  sectionContentByType: WizardState["sectionContentByType"];
  stageCostPrecision: WizardState["stageCostPrecision"];
  discountType: WizardState["discountType"];
  discountValue: WizardState["discountValue"];
  textCpBlocks: WizardState["textCpBlocks"];
  proposalTitle: WizardState["proposalTitle"];
}

export function buildProposalBlocksFromWizard(wizard: WizardBlocksInput, clientName = "Клиент") {
  const syncedBlocks = syncActiveBlockStages(wizard.stageBlocks, wizard.activeStageBlockId, wizard.stages);
  const { allStages, totalDays } = resolveWizardPricingStages(
    wizard.stageBlocks,
    wizard.activeStageBlockId,
    wizard.stages
  );
  const discount: ProposalDiscount | null =
    wizard.discountValue > 0 ? { type: wizard.discountType, value: wizard.discountValue } : null;
  const { subtotal, discountAmount, total: totalCost } = calcPricingTotals(allStages, discount);
  const totalWeeks = Math.max(1, Math.round(totalDays / 5));
  const projectTitle = wizard.proposalTitle.trim() || "Проект";

  const blocks = buildBlocksFromWizard(
    wizard.sections,
    allStages,
    wizard.teamIds,
    wizard.caseIds,
    wizard.paymentScheduleFormat,
    wizard.workStartDate,
    wizard.customPaymentRows,
    wizard.sectionContentByType,
    totalCost,
    subtotal,
    discountAmount,
    discount,
    totalDays,
    totalWeeks,
    wizard.stageCostPrecision,
    syncedBlocks,
    clientName,
    projectTitle,
    wizard.textCpBlocks
  );

  return { blocks, allStages, totalDays, discount, subtotal, discountAmount, totalCost, totalWeeks, syncedBlocks };
}

export function syncWizardStagesBeforeSave(wizard: WizardState) {
  const { stageBlocks, activeStageBlockId, stages, setField } = wizard;
  const syncedBlocks =
    stageBlocks.length > 0
      ? stageBlocks.map((block) => (block.id === activeStageBlockId ? { ...block, stages } : block))
      : [];

  setField("stageBlocks", syncedBlocks);
  if (syncedBlocks.length === 0) {
    setField("stages", []);
    setField("activeStageBlockId", null);
  }
}
