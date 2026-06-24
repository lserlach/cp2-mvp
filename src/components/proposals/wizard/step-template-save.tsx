"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useWizardStore } from "@/stores/proposal-wizard-store";
import { useLibraryStore } from "@/stores/library-store";
import { wizardStateToServiceTemplate } from "@/lib/proposals/service-template";
import { calcStageBlocksTotals, computeBlockMetrics } from "@/lib/proposals/stage-blocks";
import { formatCurrency, pluralBlocks, pluralStages } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PROPOSAL_TYPE_LABELS, WORK_FORMAT_LABELS } from "@/components/proposals/wizard/wizard-constants";
import { FloppyDisk, ArrowLeft } from "@phosphor-icons/react";

interface StepTemplateSaveProps {
  onDone: () => void;
}

export function StepTemplateSave({ onDone }: StepTemplateSaveProps) {
  const router = useRouter();
  const wizard = useWizardStore();
  const addTemplate = useLibraryStore((s) => s.addTemplate);
  const updateTemplate = useLibraryStore((s) => s.updateTemplate);

  const variantSummaries = useMemo(
    () =>
      wizard.templateVariants.map((variant) => {
        const totals = calcStageBlocksTotals(variant.stageBlocks);
        return {
          id: variant.id,
          name: variant.name,
          blockCount: variant.stageBlocks.length,
          stageCount: totals.allStages.length,
          totalDays: totals.totalDays,
          minCost: totals.totalCost,
          blocks: variant.stageBlocks.map((block) => ({
            id: block.id,
            name: block.name,
            ...computeBlockMetrics(block.stages),
            stageCount: block.stages.length,
          })),
        };
      }),
    [wizard.templateVariants]
  );

  const enabledSections = wizard.sections.filter((section) => section.enabled).length;

  const summary = useMemo(() => {
    const variantCost =
      variantSummaries.length > 0 ? Math.min(...variantSummaries.map((variant) => variant.minCost)) : 0;

    return {
      name: wizard.proposalTitle.trim(),
      description: wizard.templateDescription.trim(),
      type: wizard.proposalType,
      workFormat: wizard.workFormat,
      sections: enabledSections,
      variants: variantSummaries.length,
      team: wizard.teamIds.length,
      cases: wizard.caseIds.length,
      cost: variantCost,
      weeks: variantSummaries[0]?.totalDays
        ? Math.max(1, Math.round(variantSummaries[0].totalDays / 5))
        : 1,
    };
  }, [wizard, enabledSections, variantSummaries]);

  const handleSave = () => {
    if (!summary.name) {
      toast.error("Введите название шаблона");
      return;
    }

    const payload = wizardStateToServiceTemplate(wizard);

    if (wizard.editingTemplateId) {
      updateTemplate(wizard.editingTemplateId, payload);
      toast.success("Шаблон обновлён");
    } else {
      addTemplate(payload);
      toast.success("Шаблон создан");
    }

    wizard.reset();
    onDone();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Сохранение шаблона</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Проверьте параметры и сохраните шаблон в библиотеку
        </p>
      </div>

      <Card className="border-0 bg-white shadow-[var(--shadow-soft)]">
        <CardHeader>
          <CardTitle className="text-base">{summary.name || "Без названия"}</CardTitle>
          <CardDescription>{summary.description || "Без описания"}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm text-[var(--text-secondary)] sm:grid-cols-2">
          <p>Тип: {PROPOSAL_TYPE_LABELS[summary.type]}</p>
          <p>Формат: {WORK_FORMAT_LABELS[summary.workFormat]}</p>
          <p>Разделов: {summary.sections}</p>
          <p>Вариантов: {summary.variants > 0 ? summary.variants : "—"}</p>
          <p>Команда: {summary.team} чел.</p>
          <p>Кейсов: {summary.cases}</p>
          <p>Срок: {summary.variants > 0 ? `${summary.weeks} нед.` : "—"}</p>
          <p className="font-semibold text-[var(--text-primary)]">
            Стоимость: {summary.variants > 0 ? formatCurrency(summary.cost) : "—"}
          </p>
        </CardContent>
      </Card>

      {variantSummaries.length > 0 && (
        <Card className="border-0 bg-white shadow-[var(--shadow-soft)]">
          <CardHeader>
            <CardTitle className="text-base">Варианты, блоки и этапы</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {variantSummaries.map((variant) => (
              <div key={variant.id} className="rounded-xl bg-[var(--base-blue)] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-[var(--text-primary)]">{variant.name}</span>
                  <span className="text-[var(--text-secondary)]">
                    {pluralBlocks(variant.blockCount)} · {pluralStages(variant.stageCount)} · {variant.totalDays} дн. ·{" "}
                    {formatCurrency(variant.minCost)}
                  </span>
                </div>
                {variant.blocks.length > 0 && (
                  <div className="mt-2 space-y-1.5 pl-2">
                    {variant.blocks.map((block) => (
                      <div
                        key={block.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/70 px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-[var(--text-primary)]">{block.name}</span>
                        <span className="text-[var(--text-secondary)]">
                          {pluralStages(block.stageCount)} · {block.totalDays} дн. · {formatCurrency(block.minCost)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => router.push("/library/templates")}>
          <ArrowLeft className="size-4" />
          К библиотеке
        </Button>
        <Button className="bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]" onClick={handleSave}>
          <FloppyDisk className="size-4" />
          {wizard.editingTemplateId ? "Сохранить изменения" : "Создать шаблон"}
        </Button>
      </div>
    </div>
  );
}
