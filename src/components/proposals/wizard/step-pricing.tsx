"use client";

import { useWizardFields } from "@/hooks/use-wizard-store";
import { useAIGeneration } from "@/hooks/use-ai-generation";
import { generateStages } from "@/lib/ai/simulator";
import {
  applyHourlyRateToStages,
  calcPricingTotals,
  getStageCostFieldLabel,
  getStageWorkDays,
  type StageCostCalcMode,
  type StageCostPrecision,
} from "@/lib/proposals/stage-pricing";
import type { ProposalStage } from "@/types";
import { AILoader } from "@/components/shared/ai-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CaretDown, CaretUp, Sparkle, Trash } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { syncActiveBlockStages, resolveWizardPricingStages, createEmptyStageBlock } from "@/lib/proposals/stage-blocks";
import { StepStageBlocks } from "./step-stage-blocks";

export function StageItem({
  stage,
  index,
  costCalcMode,
  costPrecision = "approximate",
  hourlyRate,
  canMoveUp,
  canMoveDown,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
  canDelete,
}: {
  stage: ProposalStage;
  index: number;
  costCalcMode: StageCostCalcMode;
  costPrecision?: StageCostPrecision;
  hourlyRate: number;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onUpdate: (id: string, data: Partial<ProposalStage>) => void;
  onDelete: (id: string) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  canDelete: boolean;
}) {
  const workDays = getStageWorkDays(stage);
  const isHourly = costCalcMode === "hourly";

  return (
    <div className="app-item border-0 !rounded-[calc(var(--radius-control)+4px)] p-4">
      <div className="flex items-start gap-3">
        <div className="mt-1 flex flex-col gap-0.5">
          <button
            type="button"
            disabled={!canMoveUp}
            onClick={onMoveUp}
            className="rounded p-0.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-blue)] disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Переместить этап выше"
          >
            <CaretUp className="size-4" weight="bold" />
          </button>
          <button
            type="button"
            disabled={!canMoveDown}
            onClick={onMoveDown}
            className="rounded p-0.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-blue)] disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Переместить этап ниже"
          >
            <CaretDown className="size-4" weight="bold" />
          </button>
        </div>
        <div className="grid flex-1 gap-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-secondary)]">Этап {index + 1}</p>
            {canDelete && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 text-[var(--text-secondary)] hover:text-destructive"
                onClick={() => onDelete(stage.id)}
              >
                <Trash className="size-4" />
                Удалить
              </Button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label className="text-xs">Название</Label>
              <Input
                value={stage.name}
                onChange={(e) => onUpdate(stage.id, { name: e.target.value })}
                placeholder="Например, UX-прототипирование"
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Срок, раб. дней</Label>
              <Input
                type="number"
                min={0}
                value={workDays}
                onChange={(e) => {
                  const value = Math.max(0, Number(e.target.value) || 0);
                  onUpdate(stage.id, {
                    durationDays: value,
                    durationWeeks: Math.max(1, Math.round(value / 5) || 1),
                  });
                }}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">{getStageCostFieldLabel(costPrecision)}</Label>
              <Input
                type="number"
                min={0}
                value={stage.cost}
                readOnly={isHourly}
                disabled={isHourly}
                onChange={(e) => onUpdate(stage.id, { cost: Math.max(0, Number(e.target.value) || 0) })}
                className={cn("mt-1", isHourly && "bg-[var(--bg-app)] text-[var(--text-secondary)]")}
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Описание</Label>
              <Textarea
                value={stage.description}
                onChange={(e) => onUpdate(stage.id, { description: e.target.value })}
                placeholder="Состав работ и детали этапа"
                className="mt-1"
                rows={2}
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Результат</Label>
              <Textarea
                value={stage.result}
                onChange={(e) => onUpdate(stage.id, { result: e.target.value })}
                placeholder="Что получит клиент по итогам этапа"
                className="mt-1"
                rows={2}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StepPricing() {
  const {
    dealId,
    stages,
    stageBlocks,
    activeStageBlockId,
    stageCostCalcMode,
    hourlyRate,
    discountEnabled,
    discountType,
    discountValue,
    setField,
  } = useWizardFields((s) => ({
    dealId: s.dealId,
    stages: s.stages,
    stageBlocks: s.stageBlocks,
    activeStageBlockId: s.activeStageBlockId,
    stageCostCalcMode: s.stageCostCalcMode,
    hourlyRate: s.hourlyRate,
    discountEnabled: s.discountEnabled,
    discountType: s.discountType,
    discountValue: s.discountValue,
    setField: s.setField,
  }));
  const { loading, status, run, cancel } = useAIGeneration();

  const syncedBlocks = syncActiveBlockStages(stageBlocks, activeStageBlockId, stages);
  const { allStages } = resolveWizardPricingStages(stageBlocks, activeStageBlockId, stages);
  const discount = discountEnabled && discountValue > 0 ? { type: discountType, value: discountValue } : null;
  const { subtotal } = calcPricingTotals(allStages, discount);

  const generateAIStages = async () => {
    await run(async (signal) => {
      await new Promise((r) => setTimeout(r, 2000));
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      let generated = generateStages(dealId ?? "manual", subtotal || undefined);
      if (stageCostCalcMode === "hourly") {
        generated = applyHourlyRateToStages(generated, hourlyRate);
      }

      let blockId = activeStageBlockId;
      let blocks = syncedBlocks;
      if (!blockId || blocks.length === 0) {
        const newBlock = createEmptyStageBlock("Блок 1");
        blockId = newBlock.id;
        blocks = [newBlock];
        setField("stageBlocks", blocks);
        setField("activeStageBlockId", blockId);
      }

      setField("stages", generated);
      setField(
        "stageBlocks",
        blocks.map((block) => (block.id === blockId ? { ...block, stages: generated } : block))
      );
      return generated;
    }, 2000);
  };

  return (
    <div className="flex min-h-full flex-col gap-4">
      <div className="shrink-0 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Этапы и стоимость</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Создайте блоки с этапами — например, «Дизайн» и «Разработка»
            </p>
          </div>
          <Button size="sm" onClick={() => void generateAIStages()} disabled={loading}>
            <Sparkle className="size-4" />
            AI-этапы
          </Button>
        </div>

        {loading && <AILoader status={status} onCancel={cancel} />}
      </div>

      <StepStageBlocks mode="proposal" hideCostCalcCard />
    </div>
  );
}
