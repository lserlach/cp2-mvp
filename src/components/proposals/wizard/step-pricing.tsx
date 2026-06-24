"use client";

import {
  getStageCostFieldLabel,
  getStageWorkDays,
  type StageCostCalcMode,
  type StageCostPrecision,
} from "@/lib/proposals/stage-pricing";
import type { ProposalStage } from "@/types";
import { STAGE_FIELD_HINTS, WIZARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CaretDown, CaretUp, Trash } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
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
            <FormField label="Название" hint={WIZARD_FIELD_HINTS.stageName} className="sm:col-span-2">
              <Input
                value={stage.name}
                onChange={(e) => onUpdate(stage.id, { name: e.target.value })}
                placeholder="Например, UX-прототипирование"
              />
            </FormField>
            <FormField label="Срок, раб. дней" hint={WIZARD_FIELD_HINTS.stageDuration}>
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
              />
            </FormField>
            <FormField label={getStageCostFieldLabel(costPrecision)} hint={WIZARD_FIELD_HINTS.stageCost}>
              <Input
                type="number"
                min={0}
                value={stage.cost}
                readOnly={isHourly}
                disabled={isHourly}
                onChange={(e) => onUpdate(stage.id, { cost: Math.max(0, Number(e.target.value) || 0) })}
                className={cn(isHourly && "bg-[var(--bg-app)] text-[var(--text-secondary)]")}
              />
            </FormField>
            <FormField label="Описание" hint={WIZARD_FIELD_HINTS.stageDescription} className="sm:col-span-2">
              <Textarea
                value={stage.description}
                onChange={(e) => onUpdate(stage.id, { description: e.target.value })}
                placeholder="Состав работ и детали этапа"
                rows={2}
              />
            </FormField>
            <FormField label="Результат" hint={WIZARD_FIELD_HINTS.stageResult} className="sm:col-span-2">
              <Textarea
                value={stage.result}
                onChange={(e) => onUpdate(stage.id, { result: e.target.value })}
                placeholder="Что получит клиент по итогам этапа"
                rows={2}
              />
            </FormField>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StepPricing() {
  return (
    <div className="flex min-h-full flex-col gap-4">
      <div className="shrink-0">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Этапы и стоимость</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Создайте блоки с этапами — например, «Дизайн» и «Разработка»
        </p>
      </div>

      <StepStageBlocks mode="proposal" hideCostCalcCard />
    </div>
  );
}
