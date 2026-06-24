"use client";

import { useMemo, useEffect } from "react";
import { useShallow } from "zustand/react/shallow";
import { useLibraryStore } from "@/stores/library-store";
import type { DesignFirstPackage } from "@/lib/proposals/design-first";
import {
  buildDesignFirstStages,
  DESIGN_FIRST_PACKAGES,
  getDesignFirstTotalDays,
} from "@/lib/proposals/design-first";
import {
  applyServiceTemplateToWizard,
  getTemplateStageCount,
  normalizeServiceTemplate,
} from "@/lib/proposals/service-template";
import { resolveServiceTemplateVariants, normalizeTemplateVariant, countVariantStages } from "@/lib/proposals/template-variants";
import { getTeamIdsForProposalType } from "@/lib/proposals/team-templates";
import { DEFAULT_SECTIONS, normalizeWizardSections } from "@/types";
import { WIZARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  DESIGN_DEVELOPMENT_FORMATS,
  WORK_FORMAT_LABELS,
} from "./wizard-constants";
import { slugify, formatCurrency, pluralBlocks, pluralStages } from "@/lib/format";
import { getPublicProposalHostLabel } from "@/lib/proposal-url";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { getTemplateIcon } from "@/lib/proposals/template-icons";
import { Check, SlidersHorizontal } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const DESIGN_FIRST_PACKAGE_OPTIONS: DesignFirstPackage[] = [240, 320, 400];

const SECTION_CARD_CLASS = "overflow-visible border-0 bg-white shadow-[var(--shadow-soft)]";

function createDefaultWizardSections() {
  return normalizeWizardSections(
    DEFAULT_SECTIONS.map((section, order) => ({
      id: `sec-${section.type}-${order}`,
      type: section.type,
      title: section.title,
      enabled: true,
      order,
    }))
  );
}

function SelectionCheck() {
  return (
    <span
      aria-hidden
      className="absolute right-3 top-3 flex size-5 items-center justify-center rounded-full bg-[var(--accent-blue)] text-white"
    >
      <Check className="size-3" weight="bold" />
    </span>
  );
}

export function StepTypeFormat() {
  const {
    mode,
    proposalType,
    workFormat,
    designFirstPackage,
    slug,
    templateId,
    selectedVariantId,
    wizardStages,
    setField,
  } = useWizardFields((s) => ({
    mode: s.mode,
    proposalType: s.proposalType,
    workFormat: s.workFormat,
    designFirstPackage: s.designFirstPackage,
    slug: s.slug,
    templateId: s.templateId,
    selectedVariantId: s.selectedVariantId,
    wizardStages: s.stages,
    setField: s.setField,
  }));

  const { templates, libraryStages, employees, contentBlocks, contentCards, mediaAssets } = useLibraryStore(
    useShallow((s) => ({
      templates: s.templates,
      libraryStages: s.stages,
      employees: s.employees,
      contentBlocks: s.contentBlocks,
      contentCards: s.contentCards,
      mediaAssets: s.mediaAssets,
    }))
  );

  const displaySlug = slug;
  const hostLabel = useMemo(() => getPublicProposalHostLabel(), []);

  const normalizedTemplates = useMemo(
    () => templates.map((template) => normalizeServiceTemplate(template)),
    [templates]
  );

  const selectedTemplate = normalizedTemplates.find((template) => template.id === templateId);
  const isIndividual = !templateId;
  const templateVariants = selectedTemplate ? resolveServiceTemplateVariants(selectedTemplate) : [];
  const hasTemplateVariants = templateVariants.length > 1;
  const selectedTemplateHasStages = selectedTemplate ? getTemplateStageCount(selectedTemplate) > 0 : false;

  const applyIndividual = () => {
    setField("templateId", "");
    setField("proposalType", "other");
    setField("workFormat", "custom");
    setField("stages", []);
    setField("templateVariants", []);
    setField("activeVariantId", null);
    setField("stageBlocks", []);
    setField("activeStageBlockId", null);
    setField("selectedVariantId", null);
    setField("sectionContentByType", {});
    setField("sectionContentBlockIds", {});
    setField("sections", createDefaultWizardSections());
    setField("teamIds", getTeamIdsForProposalType("other"));
    setField("caseIds", []);
    setField("pricingMode", "ai");
    setField("manualTotalCost", 0);
    setField("manualTotalWeeks", 0);
    setField("generatedBlocks", []);
  };

  const applyDesignFirstPackage = (pkg: DesignFirstPackage) => {
    setField("designFirstPackage", pkg);
    const nextStages = buildDesignFirstStages(pkg);
    setField("stages", nextStages);
    setField("manualTotalCost", DESIGN_FIRST_PACKAGES[pkg].totalCost);
    setField("manualTotalWeeks", Math.max(1, Math.round(getDesignFirstTotalDays(pkg) / 5)));
    setField("pricingMode", "manual");
    setField("stageCostCalcMode", "hourly");
    setField("hourlyRate", 2_000);
  };

  const applyTemplate = (id: string, variantId?: string | null) => {
    const template = normalizedTemplates.find((item) => item.id === id);
    if (!template) return;

    const variants = resolveServiceTemplateVariants(template);
    const resolvedVariantId =
      variantId ?? template.defaultVariantId ?? variants[0]?.id ?? null;

    const patch = applyServiceTemplateToWizard(template, {
      stages: libraryStages,
      employees,
      contentBlocks,
      contentCards,
      mediaAssets,
    }, resolvedVariantId);

    Object.entries(patch).forEach(([key, value]) => {
      setField(key as keyof typeof patch, value as never);
    });
  };

  const applyTemplateVariant = (variantId: string) => {
    if (!templateId) return;
    applyTemplate(templateId, variantId);
  };

  useEffect(() => {
    if (mode === "template" || !templateId || wizardStages.length > 0) return;
    const template = normalizedTemplates.find((item) => item.id === templateId);
    if (!template || getTemplateStageCount(template) === 0) return;
    applyTemplate(templateId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateId, normalizedTemplates.length, mode]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Выбор шаблона</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Выберите шаблон из библиотеки или создайте КП индивидуально без шаблона
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {normalizedTemplates.map((template) => {
            const isSelected = templateId === template.id;
            const TemplateIcon = getTemplateIcon(template.icon);

            return (
              <Card
                key={template.id}
                className={cn(
                  "relative cursor-pointer rounded-2xl border-2 bg-[var(--base-blue)] shadow-none transition-colors",
                  isSelected
                    ? "border-[var(--accent-blue)]"
                    : "border-transparent hover:border-[var(--accent-blue)]/30"
                )}
                onClick={() => applyTemplate(template.id)}
              >
                {isSelected && <SelectionCheck />}
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <TemplateIcon className="size-4 shrink-0 text-[var(--accent-blue)]" weight="duotone" />
                    {template.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-[var(--text-secondary)]">{template.description}</p>
                </CardContent>
              </Card>
            );
          })}

        <Card
          className={cn(
            "relative cursor-pointer rounded-2xl border-2 bg-[var(--base-blue)] shadow-none transition-colors",
            isIndividual
              ? "border-[var(--accent-blue)]"
              : "border-transparent hover:border-[var(--accent-blue)]/30"
          )}
          onClick={applyIndividual}
        >
          {isIndividual && <SelectionCheck />}
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <SlidersHorizontal className="size-4 shrink-0 text-[var(--accent-blue)]" weight="duotone" />
              Индивидуальный
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-[var(--text-secondary)]">
              Без шаблона — структура, этапы и контент настраиваются с нуля
            </p>
          </CardContent>
        </Card>
      </div>

      {normalizedTemplates.length === 0 && (
        <p className="text-sm text-[var(--text-secondary)]">
          В библиотеке пока нет шаблонов. Создайте их в разделе «Библиотека → Шаблоны».
        </p>
      )}

      {selectedTemplate && hasTemplateVariants && (
        <Card className={SECTION_CARD_CLASS}>
          <CardHeader>
            <CardTitle className="text-base">Вариант шаблона</CardTitle>
            <CardDescription>
              Выберите пакет — в КП попадут этапы и стоимость только выбранного варианта
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            {templateVariants.map((variant) => {
              const normalized = normalizeTemplateVariant(variant);
              const totalDays = normalized.stageBlocks.reduce(
                (sum, block) =>
                  sum +
                  block.stages.reduce(
                    (blockSum, stage) => blockSum + (stage.durationDays ?? stage.durationWeeks * 5),
                    0
                  ),
                0
              );
              const isSelected = selectedVariantId === variant.id;

              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => applyTemplateVariant(variant.id)}
                  className={cn(
                    "relative rounded-2xl border-2 bg-[var(--base-blue)] px-4 py-4 text-left transition-colors",
                    isSelected
                      ? "border-[var(--accent-blue)]"
                      : "border-transparent hover:border-[var(--accent-blue)]/30"
                  )}
                >
                  {isSelected && <SelectionCheck />}
                  <p className="text-lg font-bold text-[var(--text-primary)]">{variant.name}</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {pluralBlocks(normalized.stageBlocks.length)} · {pluralStages(countVariantStages(variant))} · {totalDays} дн. ·{" "}
                    {formatCurrency(variant.minCost)}
                  </p>
                  {variant.description && (
                    <p className="mt-2 text-xs text-[var(--text-secondary)]">{variant.description}</p>
                  )}
                </button>
              );
            })}
          </CardContent>
        </Card>
      )}

      {selectedTemplate && !selectedTemplateHasStages && (
        <Card className={SECTION_CARD_CLASS}>
          <CardHeader>
            <CardTitle className="text-base">Блоки стоимости и сроков</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-[var(--text-secondary)]">
              {selectedTemplateHasStages
                ? "Этапы подставятся из шаблона — блоки можно изменить на следующем шаге."
                : "У этого шаблона нет блоков этапов — вы создадите их на шаге «Этапы и стоимость»."}
            </p>
          </CardContent>
        </Card>
      )}

      {proposalType === "design_development" && selectedTemplate && (
        <Card className={SECTION_CARD_CLASS}>
          <CardHeader>
            <CardTitle className="text-base">Формат сметы</CardTitle>
            <CardDescription>Можно изменить формат поверх выбранного шаблона</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {DESIGN_DEVELOPMENT_FORMATS.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setField("workFormat", fmt)}
                  className={cn(
                    "relative rounded-2xl border-2 px-4 py-3 text-left text-sm transition-colors",
                    workFormat === fmt
                      ? "border-[var(--accent-blue)] bg-[var(--accent-light)] text-[var(--accent-blue)]"
                      : "border-transparent bg-white hover:border-[var(--accent-blue)]/30"
                  )}
                >
                  {workFormat === fmt && <SelectionCheck />}
                  <p className="font-medium">{WORK_FORMAT_LABELS[fmt]}</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {proposalType === "design" &&
        selectedTemplate?.workFormat === "design_first" &&
        !hasTemplateVariants &&
        selectedTemplateHasStages && (
        <Card className={SECTION_CARD_CLASS}>
          <CardHeader>
            <CardTitle className="text-base">Пакет Design-first</CardTitle>
            <CardDescription>
              Сроки и стоимость этапов можно изменить на следующем шаге.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              {DESIGN_FIRST_PACKAGE_OPTIONS.map((pkg) => {
                const config = DESIGN_FIRST_PACKAGES[pkg];
                const totalDays = getDesignFirstTotalDays(pkg);
                const isSelected = designFirstPackage === pkg;

                return (
                  <button
                    key={pkg}
                    type="button"
                    onClick={() => applyDesignFirstPackage(pkg)}
                    className={cn(
                      "relative rounded-2xl border-2 bg-[var(--base-blue)] px-4 py-4 text-left transition-colors",
                      isSelected
                        ? "border-[var(--accent-blue)]"
                        : "border-transparent hover:border-[var(--accent-blue)]/30"
                    )}
                  >
                    {isSelected && <SelectionCheck />}
                    <p className="text-lg font-bold text-[var(--text-primary)]">{config.label}</p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{totalDays} раб. дней</p>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {mode !== "manual" && (
        <FormField label="URL-адрес КП" hint={WIZARD_FIELD_HINTS.slug}>
          <div className="flex items-center gap-2">
            <span className="text-sm text-[var(--text-secondary)]">{hostLabel}/</span>
            <Input
              id="slug"
              value={displaySlug}
              onChange={(e) => setField("slug", slugify(e.target.value))}
              placeholder="project-00"
            />
          </div>
        </FormField>
      )}
    </div>
  );
}
