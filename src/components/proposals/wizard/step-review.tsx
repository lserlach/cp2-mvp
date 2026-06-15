"use client";

import { useEffect } from "react";
import { useWizardStore } from "@/stores/proposal-wizard-store";
import { useDeal } from "@/hooks/use-deal-store-data";
import { useAIGeneration } from "@/hooks/use-ai-generation";
import { generateBlockContent } from "@/lib/ai/simulator";
import { resolveTextCpBlockContent } from "@/lib/proposals/text-cp-structure";
import { buildPaymentBlockContent } from "@/lib/proposals/payment-schedule";
import { resolveIncludedContent } from "@/lib/proposals/included-content";
import { resolveAwardsContent } from "@/lib/proposals/awards-content";
import type { PaymentScheduleFormat } from "@/types";
import type { CustomPaymentRow } from "@/lib/proposals/payment-schedule";
import { generateId } from "@/lib/store-utils";
import { resolveWizardPricingStages, syncActiveBlockStages } from "@/lib/proposals/stage-blocks";
import { calcPricingTotals } from "@/lib/proposals/stage-pricing";
import type { BlockType, ProposalBlock, ProposalDiscount } from "@/types";
import { ProposalPreview } from "@/components/proposals/blocks/block-renderer";
import { AILoader } from "@/components/shared/ai-loader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkle } from "@phosphor-icons/react";

function buildBlocksFromWizard(
  dealId: string | null,
  sections: ReturnType<typeof useWizardStore.getState>["sections"],
  stages: ReturnType<typeof useWizardStore.getState>["stages"],
  teamIds: string[],
  caseIds: string[],
  paymentScheduleFormat: PaymentScheduleFormat,
  workStartDate: string,
  customPaymentRows: CustomPaymentRow[],
  sectionContentByType: ReturnType<typeof useWizardStore.getState>["sectionContentByType"],
  totalCost: number,
  subtotalCost: number,
  discountAmount: number,
  discount: ProposalDiscount | null,
  totalDays: number,
  totalWeeks: number,
  stageCostPrecision: ReturnType<typeof useWizardStore.getState>["stageCostPrecision"],
  stageBlocks: ReturnType<typeof useWizardStore.getState>["stageBlocks"],
  clientName: string,
  projectTitle: string,
  textCpContentMode: ReturnType<typeof useWizardStore.getState>["textCpContentMode"],
  textCpBlocks: ReturnType<typeof useWizardStore.getState>["textCpBlocks"],
  textCpGenerationPrompt: string
): ProposalBlock[] {
  return sections
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order)
    .map((section, i) => {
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
      } else if (
        type === "text" &&
        (textCpBlocks.length > 0 || textCpGenerationPrompt.trim())
      ) {
        content = resolveTextCpBlockContent({
          mode: textCpContentMode,
          blocks: textCpBlocks,
          generationPrompt: textCpGenerationPrompt,
          dealId,
          clientName,
          projectTitle,
        });
      } else if (type === "included") {
        content = resolveIncludedContent(sectionContentByType.included);
      } else if (type === "awards") {
        content = resolveAwardsContent(sectionContentByType.awards);
      } else if (sectionContentByType[type]) {
        content = { ...sectionContentByType[type] };
      } else if (dealId) {
        content = generateBlockContent(type, dealId) as Record<string, unknown>;
      } else {
        content = { text: section.title };
      }

      return {
        id: generateId("block"),
        type,
        title: section.title,
        content,
        visible: true,
        order: i,
        reviewStatus: "ready" as const,
      };
    });
}

export function StepReview() {
  const wizard = useWizardStore();
  const deal = useDeal(wizard.dealId);
  const { loading, status, run, cancel } = useAIGeneration();

  const syncedBlocks = syncActiveBlockStages(wizard.stageBlocks, wizard.activeStageBlockId, wizard.stages);
  const { allStages, totalDays } = resolveWizardPricingStages(
    wizard.stageBlocks,
    wizard.activeStageBlockId,
    wizard.stages
  );
  const discount =
    wizard.discountEnabled && wizard.discountValue > 0
      ? { type: wizard.discountType, value: wizard.discountValue }
      : null;
  const { subtotal, discountAmount, total: totalCost } = calcPricingTotals(allStages, discount);
  const totalWeeks = Math.max(1, Math.round(totalDays / 5));

  const generatePreview = async () => {
    await run(async (signal) => {
      await new Promise((r) => setTimeout(r, 1500));
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      const blocks = buildBlocksFromWizard(
        wizard.dealId,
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
        deal?.clientName ?? "Клиент",
        deal?.projectName ?? (wizard.proposalTitle.trim() || "Проект"),
        wizard.textCpContentMode,
        wizard.textCpBlocks,
        wizard.textCpGenerationPrompt
      );
      wizard.setField("generatedBlocks", blocks);
      return blocks;
    }, 1500);
  };

  useEffect(() => {
    if (wizard.generatedBlocks.length === 0 && !loading) {
      void generatePreview();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isTemplate = wizard.mode === "template";

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">
            {isTemplate ? "Предпросмотр шаблона" : "Проверка КП"}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {isTemplate
              ? "Так будет выглядеть КП, созданное по этому шаблону"
              : "Предпросмотр перед публикацией — проверьте содержание разделов"}
          </p>
        </div>
        {!isTemplate && (
          <Button variant="outline" size="sm" onClick={() => void generatePreview()} disabled={loading}>
            <Sparkle className="size-4" />
            Обновить
          </Button>
        )}
      </div>

      {loading && <AILoader status={status} onCancel={cancel} />}

      {!loading && wizard.generatedBlocks.length > 0 && (
        <Card className="border-[var(--border-custom)]">
          <CardContent className="pt-6">
            <ProposalPreview
              blocks={wizard.generatedBlocks}
              stages={allStages}
              totalCost={totalCost}
              totalDays={totalDays}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
