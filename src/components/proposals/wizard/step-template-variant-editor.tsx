"use client";

import { useEffect, useMemo } from "react";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { formatCurrency, pluralBlocks, pluralStages } from "@/lib/format";
import {
  applyHourlyRateToStages,
  calcStageCostFromRate,
  createEmptyStage,
  getStageCostTotalLabel,
  type StageCostCalcMode,
} from "@/lib/proposals/stage-pricing";
import {
  calcStageBlocksTotals,
  createEmptyStageBlock,
  createEmptyTemplateVariant,
  syncActiveBlockStages,
  syncActiveVariantBlocks,
  type WizardStageBlock,
  type WizardTemplateVariant,
} from "@/lib/proposals/stage-blocks";
import type { LibraryStage, ProposalStage } from "@/types";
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

export function StepTemplateVariantEditor() {
  const {
    templateVariants,
    activeVariantId,
    activeStageBlockId,
    stageCostCalcMode,
    stageCostPrecision,
    hourlyRate,
    setField,
  } = useWizardFields((s) => ({
    templateVariants: s.templateVariants,
    activeVariantId: s.activeVariantId,
    activeStageBlockId: s.activeStageBlockId,
    stageCostCalcMode: s.stageCostCalcMode,
    stageCostPrecision: s.stageCostPrecision,
    hourlyRate: s.hourlyRate,
    setField: s.setField,
  }));

  const setVariants = (next: WizardTemplateVariant[]) => setField("templateVariants", next);

  const syncedVariants = useMemo(
    () => syncActiveVariantBlocks(templateVariants, activeVariantId, activeStageBlockId, getWorkingStages()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [templateVariants, activeVariantId, activeStageBlockId]
  );

  const activeVariant = syncedVariants.find((variant) => variant.id === activeVariantId);
  const blocks = activeVariant?.stageBlocks ?? [];
  const activeBlock = blocks.find((block) => block.id === activeStageBlockId);

  function getWorkingStages(): ProposalStage[] {
    const variant = templateVariants.find((item) => item.id === activeVariantId);
    const block = variant?.stageBlocks.find((item) => item.id === activeStageBlockId);
    return block?.stages ?? [];
  }

  const workingStages = getWorkingStages();

  const syncedBlocks = useMemo(
    () => syncActiveBlockStages(blocks, activeStageBlockId, workingStages),
    [blocks, activeStageBlockId, workingStages]
  );

  const variantMetrics = useMemo(
    () =>
      syncedVariants.map((variant) => ({
        id: variant.id,
        ...calcStageBlocksTotals(variant.stageBlocks),
        blockCount: variant.stageBlocks.length,
      })),
    [syncedVariants]
  );

  const activeVariantTotals = useMemo(
    () => calcStageBlocksTotals(syncedBlocks),
    [syncedBlocks]
  );

  const commitVariantBlocks = (nextBlocks: WizardStageBlock[]) => {
    if (!activeVariantId) return;
    setVariants(
      templateVariants.map((variant) =>
        variant.id === activeVariantId ? { ...variant, stageBlocks: nextBlocks } : variant
      )
    );
  };

  const commitStages = (nextStages: ProposalStage[]) => {
    commitVariantBlocks(syncActiveBlockStages(blocks, activeStageBlockId, nextStages));
  };

  const syncBeforeSwitch = () => {
    if (!activeVariantId || !activeStageBlockId) return templateVariants;
    return syncActiveVariantBlocks(templateVariants, activeVariantId, activeStageBlockId, workingStages);
  };

  const switchVariant = (variantId: string) => {
    const synced = syncBeforeSwitch();
    setVariants(synced);
    const nextVariant = synced.find((variant) => variant.id === variantId);
    const nextBlock = nextVariant?.stageBlocks[0];
    setField("activeVariantId", variantId);
    setField("activeStageBlockId", nextBlock?.id ?? null);
  };

  const switchBlock = (blockId: string) => {
    commitVariantBlocks(syncActiveBlockStages(blocks, activeStageBlockId, workingStages));
    setField("activeStageBlockId", blockId);
  };

  const addVariant = () => {
    const synced = syncBeforeSwitch();
    const nextVariant = createEmptyTemplateVariant(`Вариант ${synced.length + 1}`);
    setVariants([...synced, nextVariant]);
    setField("activeVariantId", nextVariant.id);
    setField("activeStageBlockId", null);
  };

  const removeVariant = (variantId: string) => {
    const synced = syncBeforeSwitch();
    const nextVariants = synced.filter((variant) => variant.id !== variantId);
    if (nextVariants.length === 0) {
      setVariants([]);
      setField("activeVariantId", null);
      setField("activeStageBlockId", null);
      return;
    }
    const nextActive = nextVariants.find((variant) => variant.id === activeVariantId) ?? nextVariants[0];
    setVariants(nextVariants);
    setField("activeVariantId", nextActive.id);
    setField("activeStageBlockId", nextActive.stageBlocks[0]?.id ?? null);
  };

  const addBlock = () => {
    commitVariantBlocks(syncActiveBlockStages(blocks, activeStageBlockId, workingStages));
    const nextBlock = createEmptyStageBlock(`Блок ${blocks.length + 1}`);
    commitVariantBlocks([...blocks, nextBlock]);
    setField("activeStageBlockId", nextBlock.id);
  };

  const removeBlock = (blockId: string) => {
    const synced = syncActiveBlockStages(blocks, activeStageBlockId, workingStages);
    const nextBlocks = synced.filter((block) => block.id !== blockId);
    if (nextBlocks.length === 0) {
      commitVariantBlocks([]);
      setField("activeStageBlockId", null);
      return;
    }
    const nextActive = nextBlocks.find((block) => block.id === activeStageBlockId) ?? nextBlocks[0];
    commitVariantBlocks(nextBlocks);
    setField("activeStageBlockId", nextActive.id);
  };

  const updateActiveVariantMeta = (patch: Partial<Pick<WizardTemplateVariant, "name" | "description">>) => {
    if (!activeVariantId) return;
    setVariants(
      templateVariants.map((variant) =>
        variant.id === activeVariantId ? { ...variant, ...patch } : variant
      )
    );
  };

  const updateActiveBlockMeta = (patch: Partial<Pick<WizardStageBlock, "name" | "description">>) => {
    if (!activeStageBlockId) return;
    commitVariantBlocks(
      blocks.map((block) => (block.id === activeStageBlockId ? { ...block, ...patch } : block))
    );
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
    commitStages([...workingStages, next]);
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

  return (
    <div className="flex min-h-full flex-col gap-4">
      <div className="shrink-0">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Варианты, блоки и этапы</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Структура: вариант → блоки → этапы. При создании КП выбирается один вариант со всеми его блоками.
        </p>
      </div>

      {syncedVariants.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-custom)] bg-[var(--base-blue)] px-6 py-10 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">Вариантов пока нет</p>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Добавьте варианты — например, пакеты «240 000 ₽», «320 000 ₽», «400 000 ₽»
          </p>
          <Button size="sm" className="mt-5" onClick={addVariant}>
            <Plus className="size-4" />
            Добавить вариант
          </Button>
        </div>
      ) : (
        <>
          <div className="shrink-0 space-y-4">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                Варианты шаблона
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {syncedVariants.map((variant) => {
                  const metrics = variantMetrics.find((item) => item.id === variant.id);
                  const isActive = variant.id === activeVariantId;

                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => switchVariant(variant.id)}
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
                      <p className="pr-6 text-sm font-semibold text-[var(--text-primary)]">{variant.name}</p>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {pluralBlocks(metrics?.blockCount ?? 0)} · {pluralStages(metrics?.allStages.length ?? 0)} ·{" "}
                        {formatCurrency(metrics?.totalCost ?? 0)}
                      </p>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={addVariant}
                  className="flex items-center gap-2 rounded-2xl border border-dashed border-[var(--border-custom)] px-4 py-3 text-sm font-medium text-[var(--accent-blue)] hover:border-[var(--accent-blue)] hover:bg-[var(--accent-light)]"
                >
                  <Plus className="size-4" />
                  Добавить вариант
                </button>
              </div>
            </div>

            {activeVariant && (
              <Card className={SECTION_CARD_CLASS}>
                <CardHeader className={META_CARD_HEADER_CLASS}>
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-base font-semibold">Создание варианта</CardTitle>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-[var(--text-secondary)] hover:text-destructive"
                      onClick={() => removeVariant(activeVariant.id)}
                    >
                      <Trash className="size-4" />
                      Удалить вариант
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className={META_CARD_CONTENT_CLASS}>
                  <FormField label="Название" hint={WIZARD_FIELD_HINTS.variantName} className="sm:col-span-2">
                    <Input
                      value={activeVariant.name}
                      onChange={(e) => updateActiveVariantMeta({ name: e.target.value })}
                      placeholder="Например: 320 000 ₽"
                    />
                  </FormField>
                  <FormField label="Описание (необязательно)" hint={WIZARD_FIELD_HINTS.variantDescription} className="sm:col-span-2">
                    <Textarea
                      value={activeVariant.description}
                      onChange={(e) => updateActiveVariantMeta({ description: e.target.value })}
                      placeholder="Кратко опишите отличия варианта"
                      rows={2}
                    />
                  </FormField>
                </CardContent>
              </Card>
            )}
          </div>

          {activeVariant && (
            <div className="mt-6 shrink-0 space-y-4">
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                  Блоки варианта «{activeVariant.name}»
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {syncedBlocks.map((block) => {
                    const isActive = block.id === activeStageBlockId;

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
                </div>
              </div>

            {activeBlock && (
              <Card className={SECTION_CARD_CLASS}>
                <CardHeader className={META_CARD_HEADER_CLASS}>
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-base font-semibold">Создание блока</CardTitle>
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
                  />
                </CardContent>
              </Card>
            )}
            </div>
          )}

          {activeBlock ? (
            <Card className="min-h-0 flex-1 border-0 bg-[var(--base-blue)] shadow-none">
              <CardHeader className="pb-3">
                <CardTitle className="text-xl font-semibold text-[var(--text-primary)]">
                  Этапы блока «{activeBlock.name}»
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
          ) : (
            activeVariant && (
              <div className="rounded-2xl border border-dashed border-[var(--border-custom)] bg-[var(--base-blue)] px-6 py-8 text-center">
                <p className="text-sm text-[var(--text-secondary)]">
                  Добавьте блок в вариант «{activeVariant.name}», чтобы настроить этапы
                </p>
                <Button size="sm" className="mt-4" onClick={addBlock}>
                  <Plus className="size-4" />
                  Добавить блок
                </Button>
              </div>
            )
          )}

          {activeVariant && (
            <div className="sticky bottom-0 z-10 shrink-0 py-1">
              <div className="grid grid-cols-4 gap-3 rounded-2xl bg-white/95 px-3 py-3 shadow-[var(--shadow-soft)] backdrop-blur-sm">
                <div className="rounded-xl bg-[var(--accent-light)] px-3 py-2.5">
                  <p className="text-xs text-[var(--text-secondary)]">Блоков</p>
                  <p className="text-lg font-bold text-[var(--text-primary)]">{syncedBlocks.length}</p>
                </div>
                <div className="rounded-xl bg-[var(--accent-light)] px-3 py-2.5">
                  <p className="text-xs text-[var(--text-secondary)]">Этапов</p>
                  <p className="text-lg font-bold text-[var(--text-primary)]">
                    {activeVariantTotals.allStages.length}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--accent-light)] px-3 py-2.5">
                  <p className="text-xs text-[var(--text-secondary)]">Срок</p>
                  <p className="text-lg font-bold text-[var(--text-primary)]">
                    {activeVariantTotals.totalDays} раб. дн.
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--accent-light)] px-3 py-2.5">
                  <p className="text-xs text-[var(--text-secondary)]">{getStageCostTotalLabel(stageCostPrecision)}</p>
                  <p className="text-lg font-bold text-[var(--accent-blue)]">
                    {formatCurrency(activeVariantTotals.totalCost)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
