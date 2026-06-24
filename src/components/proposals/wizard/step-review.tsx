"use client";

import { useMemo } from "react";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { buildProposalBlocksFromWizard } from "@/lib/proposals/wizard-blocks";
import { ProposalPreview } from "@/components/proposals/blocks/block-renderer";
import { Card, CardContent } from "@/components/ui/card";

export function StepReview() {
  const {
    mode,
    sections,
    stageBlocks,
    activeStageBlockId,
    stages,
    teamIds,
    caseIds,
    paymentScheduleFormat,
    workStartDate,
    customPaymentRows,
    sectionContentByType,
    stageCostPrecision,
    discountType,
    discountValue,
    textCpBlocks,
    proposalTitle,
    generatedBlocks,
  } = useWizardFields((s) => ({
    mode: s.mode,
    sections: s.sections,
    stageBlocks: s.stageBlocks,
    activeStageBlockId: s.activeStageBlockId,
    stages: s.stages,
    teamIds: s.teamIds,
    caseIds: s.caseIds,
    paymentScheduleFormat: s.paymentScheduleFormat,
    workStartDate: s.workStartDate,
    customPaymentRows: s.customPaymentRows,
    sectionContentByType: s.sectionContentByType,
    stageCostPrecision: s.stageCostPrecision,
    discountType: s.discountType,
    discountValue: s.discountValue,
    textCpBlocks: s.textCpBlocks,
    proposalTitle: s.proposalTitle,
    generatedBlocks: s.generatedBlocks,
  }));

  const clientName =
    (generatedBlocks.find((block) => block.type === "cover")?.content.clientName as string | undefined) ??
    "Клиент";

  const previewData = useMemo(
    () =>
      buildProposalBlocksFromWizard(
        {
          sections,
          stageBlocks,
          activeStageBlockId,
          stages,
          teamIds,
          caseIds,
          paymentScheduleFormat,
          workStartDate,
          customPaymentRows,
          sectionContentByType,
          stageCostPrecision,
          discountType,
          discountValue,
          textCpBlocks,
          proposalTitle,
        },
        clientName
      ),
    [
      sections,
      stageBlocks,
      activeStageBlockId,
      stages,
      teamIds,
      caseIds,
      paymentScheduleFormat,
      workStartDate,
      customPaymentRows,
      sectionContentByType,
      stageCostPrecision,
      discountType,
      discountValue,
      textCpBlocks,
      proposalTitle,
      clientName,
    ]
  );

  const isTemplate = mode === "template";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">
          {isTemplate ? "Предпросмотр шаблона" : "Проверка КП"}
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {isTemplate
            ? "Так будет выглядеть КП, созданное по этому шаблону"
            : "Предпросмотр перед публикацией — проверьте содержимое разделов"}
        </p>
      </div>

      {previewData.blocks.length > 0 && (
        <Card className="border-[var(--border-custom)]">
          <CardContent className="pt-6">
            <ProposalPreview
              blocks={previewData.blocks}
              stages={previewData.allStages}
              totalCost={previewData.totalCost}
              totalDays={previewData.totalDays}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
