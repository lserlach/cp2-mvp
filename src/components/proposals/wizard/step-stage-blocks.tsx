"use client";

import { useEffect, useMemo } from "react";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { formatCurrency, pluralStages } from "@/lib/format";
import {
  applyHourlyRateToStages,
  calcPricingTotals,
  calcStageCostFromRate,
  createEmptyStage,
  getStageCostTotalLabel,
  type StageCostCalcMode,
} from "@/lib/proposals/stage-pricing";
import {
  calcStageBlocksTotals,
  computeBlockMetrics,
  createEmptyStageBlock,
  syncActiveBlockStages,
  type WizardStageBlock,
} from "@/lib/proposals/stage-blocks";
import type { ProposalStage, LibraryStage } from "@/types";
import { WIZARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Check, Plus, Trash } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { StageItem } from "./step-pricing";
import { StagePicker } from "./stage-picker";
import { BlockCostRulesFields } from "./block-cost-rules-fields";
import { proposalStageFromLibrary } from "@/lib/proposals/library-stage";

const SECTION_CARD_CLASS =
  "gap-2 overflow-visible border-0 bg-white py-3 shadow-[var(--shadow-soft)] [--card-spacing:--spacing(3)]";
const META_CARD_HEADER_CLASS = "pb-0";
const META_CARD_CONTENT_CLASS = "grid gap-3 pt-0 sm:grid-cols-2";

interface StepStageBlocksProps {
  mode?: "template" | "proposal";
  hideCostCalcCard?: boolean;
}

export function StepStageBlocks({ mode = "template", hideCostCalcCard = false }: StepStageBlocksProps) {
  const isTemplate = mode === "template";
  const syncGlobalStages = mode === "proposal";

  const {
    stages,
    stageBlocks,
    activeStageBlockId,
    stageCostCalcMode,
    stageCostPrecision,
    hourlyRate,
    discountType,
    discountValue,
    setField,
  } = useWizardFields((s) => ({
    stages: s.stages,
    stageBlocks: s.stageBlocks,
    activeStageBlockId: s.activeStageBlockId,
    stageCostCalcMode: s.stageCostCalcMode,
    stageCostPrecision: s.stageCostPrecision,
    hourlyRate: s.hourlyRate,
    discountType: s.discountType,
    discountValue: s.discountValue,
    setField: s.setField,
  }));

  const blocks = stageBlocks;
  const activeBlockId = activeStageBlockId;
  const setBlocks = (next: WizardStageBlock[]) => setField("stageBlocks", next);
  const setActiveBlockId = (id: string | null) => setField("activeStageBlockId", id);

  const activeBlock = blocks.find((block) => block.id === activeBlockId);
  const workingStages = activeBlock?.stages ?? (syncGlobalStages ? stages : []);

  const syncedBlocks = useMemo(
    () => syncActiveBlockStages(blocks, activeBlockId, workingStages),
    [blocks, activeBlockId, workingStages]
  );

  const { totalDays, allStages } = useMemo(
    () => calcStageBlocksTotals(syncedBlocks),
    [syncedBlocks]
  );

  const blockMetrics = useMemo(
    () =>
      syncedBlocks.map((block) => ({
        id: block.id,
        ...computeBlockMetrics(block.stages),
      })),
    [syncedBlocks]
  );

  const commitStages = (nextStages: ProposalStage[]) => {
    setBlocks(syncActiveBlockStages(blocks, activeBlockId, nextStages));
    if (syncGlobalStages) {
      setField("stages", nextStages);
    }
  };

  const switchBlock = (blockId: string) => {
    const synced = syncActiveBlockStages(blocks, activeBlockId, workingStages);
    const nextBlock = synced.find((block) => block.id === blockId);
    setBlocks(synced);
    setActiveBlockId(blockId);
    if (syncGlobalStages) {
      setField("stages", nextBlock?.stages ?? []);
    }
  };

  const addBlock = () => {
    const synced = syncActiveBlockStages(blocks, activeBlockId, workingStages);
    const nextBlock = createEmptyStageBlock(`Блок ${synced.length + 1}`);
    setBlocks([...synced, nextBlock]);
    setActiveBlockId(nextBlock.id);
    if (syncGlobalStages) {
      setField("stages", []);
    }
  };

  const removeBlock = (blockId: string) => {
    const synced = syncActiveBlockStages(blocks, activeBlockId, workingStages);
    const nextBlocks = synced.filter((block) => block.id !== blockId);
    if (nextBlocks.length === 0) {
      setBlocks([]);
      setActiveBlockId(null);
      if (syncGlobalStages) {
        setField("stages", []);
      }
      return;
    }
    const nextActive = nextBlocks.find((block) => block.id === activeBlockId) ?? nextBlocks[0];
    setBlocks(nextBlocks);
    setActiveBlockId(nextActive.id);
    if (syncGlobalStages) {
      setField("stages", nextActive.stages);
    }
  };

  const clearAllBlocks = () => {
    setBlocks([]);
    setActiveBlockId(null);
    if (syncGlobalStages) {
      setField("stages", []);
    }
  };

  const updateActiveBlockMeta = (patch: Partial<Pick<WizardStageBlock, "name" | "description">>) => {
    if (!activeBlockId) return;
    setBlocks(blocks.map((block) => (block.id === activeBlockId ? { ...block, ...patch } : block)));
  };

  const moveStage = (id: string, direction: -1 | 1) => {
    const sorted = [...workingStages].sort((a, b) => a.order - b.order);
    const index = sorted.findIndex((stage) => stage.id === id);
    const newIndex = index + direction;
    if (index < 0 || newIndex < 0 || newIndex >= sorted.length) return;
    const reordered = [...sorted];
    [reordered[index], reordered[newIndex]] = [reordered[newIndex], reordered[index]];
    commitStages(reordered.map((stage, order) => ({ ...stage, order })));
  };

  const updateStage = (id: string, data: Partial<ProposalStage>) => {
    commitStages(
      workingStages.map((stage) => {
        if (stage.id !== id) return stage;
        const updated = { ...stage, ...data };
        if (stageCostCalcMode === "hourly") {
          updated.cost = calcStageCostFromRate(updated, hourlyRate);
        }
        return updated;
      })
    );
  };

  const addStage = () => {
    const order = workingStages.length;
    let next = createEmptyStage(order);
    if (stageCostCalcMode === "hourly") {
      next = { ...next, cost: calcStageCostFromRate(next, hourlyRate) };
    }
    commitStages([...workingStages, next]);
  };

  const addStageFromLibrary = (libraryStage: LibraryStage) => {
    const order = workingStages.length;
    const next = proposalStageFromLibrary(
      libraryStage,
      order,
      stageCostCalcMode,
      hourlyRate,
      calcStageCostFromRate
    );
    commitStages([...stages, next]);
  };

  const removeStage = (id: string) => {
    commitStages(workingStages.filter((stage) => stage.id !== id).map((stage, order) => ({ ...stage, order })));
  };

  const setCostCalcMode = (calcMode: StageCostCalcMode) => {
    setField("stageCostCalcMode", calcMode);
    if (calcMode === "hourly" && workingStages.length > 0) {
      commitStages(applyHourlyRateToStages(workingStages, hourlyRate));
    }
  };

  const setHourlyRate = (rate: number) => {
    const nextRate = Math.max(0, rate);
    setField("hourlyRate", nextRate);
    if (stageCostCalcMode === "hourly" && workingStages.length > 0) {
      commitStages(applyHourlyRateToStages(workingStages, nextRate));
    }
  };

  useEffect(() => {
    if (stageCostCalcMode !== "hourly" || workingStages.length === 0) return;
    const needsRecalc = workingStages.some((stage) => stage.cost !== calcStageCostFromRate(stage, hourlyRate));
    if (needsRecalc) {
      commitStages(applyHourlyRateToStages(workingStages, hourlyRate));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sortedStages = [...workingStages].sort((a, b) => a.order - b.order);

  const discount = discountValue > 0 ? { type: discountType, value: discountValue } : null;
  const { subtotal, discountAmount, total: discountedTotal } = calcPricingTotals(allStages, discount);

  return (
    <div className="flex min-h-full flex-col gap-4">
      {!hideCostCalcCard && (
        <div className="shrink-0">
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Блоки стоимости и сроков</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {isTemplate
              ? "Необязательно: добавьте блоки с этапами (например, «Дизайн» и «Разработка») или оставьте пустым"
              : "Создайте блоки с этапами, сроками и стоимостью — каждый блок отображается отдельно в КП"}
          </p>
        </div>
      )}

      {syncedBlocks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-custom)] bg-[var(--base-blue)] px-6 py-10 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">Блоков пока нет</p>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {isTemplate
              ? "Шаблон может содержать только контент и структуру — блоки этапов заполнят при создании КП"
              : "Добавьте первый блок, например «Дизайн» или «Разработка»"}
          </p>
          <Button size="sm" className="mt-5" onClick={addBlock}>
            <Plus className="size-4" />
            Добавить блок
          </Button>
        </div>
      ) : (
        <>
          <div className="shrink-0 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {syncedBlocks.map((block) => {
                const metrics = blockMetrics.find((item) => item.id === block.id);
                const isActive = block.id === activeBlockId;

                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => switchBlock(block.id)}
                    className={cn(
                      "relative rounded-2xl border-2 px-4 py-3 text-left transition-colors",
                      isActive
                        ? "border-[var(--accent-blue)] bg-[var(--accent-light)]"
                        : "border-transparent bg-[var(--base-blue)] hover:border-[var(--accent-blue)]/30"
                    )}
                  >
                    {isActive && (
                      <span className="absolute right-2 top-2 text-[var(--accent-blue)]">
                        <Check className="size-4" weight="bold" />
                      </span>
                    )}
                    <p className="pr-6 text-sm font-semibold text-[var(--text-primary)]">{block.name}</p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {pluralStages(block.stages.length)} · {metrics?.totalDays ?? 0} дн. ·{" "}
                      {formatCurrency(metrics?.minCost ?? 0)}
                    </p>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={addBlock}
                className="flex items-center gap-2 rounded-2xl border border-dashed border-[var(--border-custom)] px-4 py-3 text-sm font-medium text-[var(--accent-blue)] hover:border-[var(--accent-blue)] hover:bg-[var(--accent-light)]"
              >
                <Plus className="size-4" />
                Добавить блок
              </button>
              <button
                type="button"
                onClick={clearAllBlocks}
                className="flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-[var(--text-secondary)] hover:text-destructive"
              >
                <Trash className="size-4" />
                Удалить все
              </button>
            </div>

            {activeBlock && (
              <Card className={SECTION_CARD_CLASS}>
                <CardHeader className={META_CARD_HEADER_CLASS}>
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-base font-semibold">Название блока</CardTitle>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-[var(--text-secondary)] hover:text-destructive"
                      onClick={() => removeBlock(activeBlock.id)}
                    >
                      <Trash className="size-4" />
                      Удалить блок
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className={META_CARD_CONTENT_CLASS}>
                  <FormField label="Название" hint={WIZARD_FIELD_HINTS.blockName} className="sm:col-span-2">
                    <Input
                      value={activeBlock.name}
                      onChange={(e) => updateActiveBlockMeta({ name: e.target.value })}
                      placeholder="Например: Дизайн"
                    />
                  </FormField>
                  <FormField label="Описание (необязательно)" hint={WIZARD_FIELD_HINTS.blockDescription} className="sm:col-span-2">
                    <Textarea
                      value={activeBlock.description}
                      onChange={(e) => updateActiveBlockMeta({ description: e.target.value })}
                      placeholder="Кратко опишите состав блока"
                      rows={2}
                    />
                  </FormField>
                  <BlockCostRulesFields
                    stageCostCalcMode={stageCostCalcMode as StageCostCalcMode}
                    stageCostPrecision={stageCostPrecision}
                    hourlyRate={hourlyRate}
                    onCostCalcModeChange={setCostCalcMode}
                    onHourlyRateChange={setHourlyRate}
                    onPrecisionChange={(precision) => setField("stageCostPrecision", precision)}
                    discount={
                      !isTemplate
                        ? {
                            type: discountType,
                            value: discountValue,
                            discountAmount,
                            subtotal,
                            onTypeChange: (type) => setField("discountType", type),
                            onValueChange: (value) => {
                              setField("discountValue", value);
                              setField("discountEnabled", value > 0);
                            },
                          }
                        : undefined
                    }
                  />
                </CardContent>
              </Card>
            )}
          </div>

          <Card className="min-h-0 flex-1 border-0 bg-[var(--base-blue)] shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-xl font-semibold text-[var(--text-primary)]">
                Этапы блока «{activeBlock?.name ?? "—"}»
              </CardTitle>
            </CardHeader>
            <CardContent>
              {sortedStages.length === 0 ? (
                <div className="rounded-[var(--radius-control)] border border-dashed border-[var(--border-custom)] px-4 py-8 text-center">
                  <p className="text-sm text-[var(--text-secondary)]">Этапов в этом блоке пока нет</p>
                  <div className="mt-4 flex justify-center">
                    <StagePicker onPickLibraryStage={addStageFromLibrary} onAddEmpty={addStage} />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {sortedStages.map((stage, index) => (
                    <StageItem
                      key={stage.id}
                      stage={stage}
                      index={index}
                      costCalcMode={stageCostCalcMode as StageCostCalcMode}
                      costPrecision={stageCostPrecision}
                      hourlyRate={hourlyRate}
                      canMoveUp={index > 0}
                      canMoveDown={index < sortedStages.length - 1}
                      onUpdate={updateStage}
                      onDelete={removeStage}
                      onMoveUp={() => moveStage(stage.id, -1)}
                      onMoveDown={() => moveStage(stage.id, 1)}
                      canDelete={workingStages.length > 1}
                    />
                  ))}
                  <div className="flex justify-center pt-1">
                    <StagePicker
                      onPickLibraryStage={addStageFromLibrary}
                      onAddEmpty={addStage}
                      triggerVariant="outline"
                      triggerSize="default"
                      className="w-full max-w-none border-dashed"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="sticky bottom-0 z-10 shrink-0 py-1">
            <div className="grid grid-cols-4 gap-3 rounded-2xl bg-white/95 px-3 py-3 shadow-[var(--shadow-soft)] backdrop-blur-sm">
              <div className="rounded-xl bg-[var(--accent-light)] px-3 py-2.5">
                <p className="text-xs text-[var(--text-secondary)]">Блоков</p>
                <p className="text-lg font-bold text-[var(--text-primary)]">{syncedBlocks.length}</p>
              </div>
              <div className="rounded-xl bg-[var(--accent-light)] px-3 py-2.5">
                <p className="text-xs text-[var(--text-secondary)]">Этапов</p>
                <p className="text-lg font-bold text-[var(--text-primary)]">{allStages.length}</p>
              </div>
              <div className="rounded-xl bg-[var(--accent-light)] px-3 py-2.5">
                <p className="text-xs text-[var(--text-secondary)]">Срок</p>
                <p className="text-lg font-bold text-[var(--text-primary)]">{totalDays} раб. дн.</p>
              </div>
              <div className="rounded-xl bg-[var(--accent-light)] px-3 py-2.5">
                <p className="text-xs text-[var(--text-secondary)]">{getStageCostTotalLabel(stageCostPrecision)}</p>
                <p className="text-lg font-bold text-[var(--accent-blue)]">{formatCurrency(discountedTotal)}</p>
                {discountAmount > 0 && (
                  <p className="text-[10px] text-[var(--text-secondary)] line-through">
                    {formatCurrency(subtotal)}
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
