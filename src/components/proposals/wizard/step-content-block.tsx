"use client";

import { useEffect, useMemo } from "react";
import { useShallow } from "zustand/react/shallow";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { useLibraryStore } from "@/stores/library-store";
import { useWizardStore } from "@/stores/proposal-wizard-store";
import { getTeamIdsForProposalType } from "@/lib/proposals/team-templates";
import { resolveWizardPricingStages } from "@/lib/proposals/stage-blocks";
import { getDefaultContentForBlockType } from "@/lib/library/content-block-sections";
import { resolveContentBlockPayload, isCardsOnlyLibraryBlockType } from "@/lib/library/content-combo";
import { buildSpecialOfferContentFromLibrary, resolveSpecialOfferContent } from "@/lib/proposals/special-offer-content";
import { getTeamCombos, resolveTeamComboMemberIds } from "@/lib/library/team-combo";
import { getCaseCombos, resolveCaseComboCaseIds } from "@/lib/library/case-combo";
import { isLibraryDrivenContentStep } from "@/lib/proposals/wizard-content-steps";
import { EmployeeAvatar } from "@/components/library/employee-avatar";
import { ContentBlockVariantEditor } from "@/components/library/content-block-variant-editor";
import { PaymentScheduleFields } from "@/components/proposals/wizard/payment-schedule-fields";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { BlockType, ContentBlock } from "@/types";

interface StepContentBlockProps {
  blockType: BlockType;
}

function VariantPicker({
  variants,
  selectedId,
  onSelect,
}: {
  variants: ContentBlock[];
  selectedId?: string;
  onSelect: (variant: ContentBlock) => void;
}) {
  if (variants.length === 0) {
    return (
      <p className="rounded-[var(--radius-control)] bg-[var(--base-blue)] px-3 py-2 text-sm text-[var(--text-secondary)]">
        В библиотеке пока нет комбо для этого раздела. Контент можно настроить ниже.
      </p>
    );
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {variants.map((variant) => {
        const isSelected = selectedId === variant.id;

        return (
          <button
            key={variant.id}
            type="button"
            onClick={() => onSelect(variant)}
            className={cn(
              "rounded-[var(--radius-control)] border p-3 text-left transition-colors",
              isSelected
                ? "border-[var(--accent-blue)] bg-[var(--accent-light)]"
                : "border-[var(--border-custom)] bg-white hover:border-[var(--accent-blue)]/40"
            )}
          >
            <p className="text-sm font-medium text-[var(--text-primary)]">{variant.name}</p>
            {variant.description ? (
              <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">{variant.description}</p>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function StepContentBlock({ blockType }: StepContentBlockProps) {
  const section = useWizardFields((s) => s.sections.find((item) => item.type === blockType));
  const {
    mode,
    teamIds,
    caseIds,
    paymentScheduleFormat,
    workStartDate,
    customPaymentRows,
    stageBlocks,
    activeStageBlockId,
    stages,
    proposalType,
    sectionContentBlockIds,
    sectionContentByType,
    setField,
  } = useWizardFields((s) => ({
    mode: s.mode,
    teamIds: s.teamIds,
    caseIds: s.caseIds,
    paymentScheduleFormat: s.paymentScheduleFormat,
    workStartDate: s.workStartDate,
    customPaymentRows: s.customPaymentRows,
    stageBlocks: s.stageBlocks,
    activeStageBlockId: s.activeStageBlockId,
    stages: s.stages,
    proposalType: s.proposalType,
    sectionContentBlockIds: s.sectionContentBlockIds,
    sectionContentByType: s.sectionContentByType,
    setField: s.setField,
  }));

  const { employees, cases, contentBlocks, contentCards, mediaAssets } = useLibraryStore(
    useShallow((s) => ({
      employees: s.employees,
      cases: s.cases,
      contentBlocks: s.contentBlocks,
      contentCards: s.contentCards,
      mediaAssets: s.mediaAssets,
    }))
  );

  const isTemplate = mode === "template";
  const title = section?.title ?? blockType;
  const libraryVariants = useMemo(
    () => contentBlocks.filter((block) => block.type === blockType),
    [blockType, contentBlocks]
  );
  const teamCombos = useMemo(() => getTeamCombos(contentBlocks), [contentBlocks]);
  const caseCombos = useMemo(() => getCaseCombos(contentBlocks), [contentBlocks]);
  const selectedTeamComboId = useMemo(() => {
    const match = teamCombos.find(
      (combo) => JSON.stringify(combo.cardIds ?? []) === JSON.stringify(teamIds)
    );
    return match?.id;
  }, [teamCombos, teamIds]);
  const selectedCaseComboId = useMemo(() => {
    const match = caseCombos.find(
      (combo) => JSON.stringify(combo.cardIds ?? []) === JSON.stringify(caseIds)
    );
    return match?.id;
  }, [caseCombos, caseIds]);
  const isCardsOnlyStep = isCardsOnlyLibraryBlockType(blockType);
  const settingsVariant = useMemo(() => {
    if (!isCardsOnlyStep) return null;
    return (
      libraryVariants.find((block) => !block.cardIds?.length) ?? libraryVariants[0] ?? null
    );
  }, [isCardsOnlyStep, libraryVariants]);
  const selectedVariantId = sectionContentBlockIds[blockType];
  const sectionContent = sectionContentByType[blockType] ?? getDefaultContentForBlockType(blockType);
  const specialOfferSettings = useMemo(
    () => ({
      offerDeadlineDays: sectionContent.offerDeadlineDays,
      introText: sectionContent.introText,
      selectedGiftId: sectionContent.selectedGiftId,
    }),
    [sectionContent.introText, sectionContent.offerDeadlineDays, sectionContent.selectedGiftId]
  );
  const specialOfferContent = useMemo(
    () => (blockType === "special-offer" ? resolveSpecialOfferContent(sectionContent) : null),
    [blockType, sectionContent]
  );

  const { allStages } = useMemo(
    () => resolveWizardPricingStages(stageBlocks, activeStageBlockId, stages),
    [stageBlocks, activeStageBlockId, stages]
  );

  useEffect(() => {
    if (blockType !== "team" || teamIds.length > 0) return;
    setField("teamIds", getTeamIdsForProposalType(proposalType));
  }, [blockType, proposalType, setField, teamIds.length]);

  useEffect(() => {
    if (!isLibraryDrivenContentStep(blockType)) return;

    if (isCardsOnlyStep) {
      if (!settingsVariant) return;
      if (selectedVariantId === settingsVariant.id) return;

      const currentState = useWizardStore.getState();
      setField("sectionContentBlockIds", {
        ...currentState.sectionContentBlockIds,
        [blockType]: settingsVariant.id,
      });
      setField("sectionContentByType", {
        ...currentState.sectionContentByType,
        [blockType]: buildSpecialOfferContentFromLibrary(
          contentCards,
          mediaAssets,
          settingsVariant.defaultContent
        ),
      });
      return;
    }

    if (selectedVariantId || libraryVariants.length === 0) return;

    const firstVariant = libraryVariants[0];
    const currentState = useWizardStore.getState();

    setField("sectionContentBlockIds", {
      ...currentState.sectionContentBlockIds,
      [blockType]: firstVariant.id,
    });
    setField("sectionContentByType", {
      ...currentState.sectionContentByType,
      [blockType]: resolveContentBlockPayload(firstVariant, contentCards, mediaAssets),
    });
  }, [
    blockType,
    contentCards,
    isCardsOnlyStep,
    libraryVariants,
    mediaAssets,
    selectedVariantId,
    setField,
    settingsVariant,
  ]);

  useEffect(() => {
    if (blockType !== "special-offer") return;

    const nextContent = buildSpecialOfferContentFromLibrary(
      contentCards,
      mediaAssets,
      specialOfferSettings
    );
    const mergedContent = {
      ...nextContent,
      selectedGiftId:
        typeof sectionContent.selectedGiftId === "string" &&
        Array.isArray(nextContent.cards) &&
        nextContent.cards.some(
          (card) =>
            typeof card === "object" &&
            card !== null &&
            "id" in card &&
            card.id === sectionContent.selectedGiftId
        )
          ? sectionContent.selectedGiftId
          : nextContent.selectedGiftId,
    };
    const currentContent = sectionContentByType[blockType];
    if (JSON.stringify(currentContent) === JSON.stringify(mergedContent)) return;

    setField("sectionContentByType", {
      ...sectionContentByType,
      [blockType]: mergedContent,
    });
  }, [
    blockType,
    contentCards,
    mediaAssets,
    sectionContentByType,
    setField,
    specialOfferSettings,
  ]);

  const selectVariant = (variant: ContentBlock) => {
    setField("sectionContentBlockIds", { ...sectionContentBlockIds, [blockType]: variant.id });
    setField("sectionContentByType", {
      ...sectionContentByType,
      [blockType]: resolveContentBlockPayload(variant, contentCards, mediaAssets),
    });
  };

  const updateSectionContent = (content: Record<string, unknown>) => {
    setField("sectionContentByType", {
      ...sectionContentByType,
      [blockType]: content,
    });
  };

  const toggleTeam = (id: string) => {
    const next = teamIds.includes(id) ? teamIds.filter((item) => item !== id) : [...teamIds, id];
    setField("teamIds", next);
  };

  const toggleCase = (id: string) => {
    const next = caseIds.includes(id) ? caseIds.filter((item) => item !== id) : [...caseIds, id];
    setField("caseIds", next);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">{title}</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {blockType === "team"
            ? "Выберите комбо из библиотеки и настройте состав команды"
            : blockType === "cases"
              ? "Выберите комбо из библиотеки и настройте подборку кейсов"
            : blockType === "special-offer"
              ? "Настройте условия и выберите один подарок для этого КП"
              : isLibraryDrivenContentStep(blockType)
                ? "Выберите комбо из библиотеки и настройте контент для этого раздела"
                : "Укажите параметры графика оплаты"}
        </p>
      </div>

      {blockType === "team" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-[var(--text-primary)]">Комбо из библиотеки</p>
            <VariantPicker
              variants={teamCombos}
              selectedId={selectedTeamComboId}
              onSelect={(combo) => setField("teamIds", resolveTeamComboMemberIds(combo, employees))}
            />
          </div>

          <div className="rounded-[var(--radius-control)] bg-[var(--base-blue)]/50 p-4">
            <p className="mb-3 text-sm font-medium text-[var(--text-primary)]">Состав команды</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {employees.map((employee) => (
                <label
                  key={employee.id}
                  className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] bg-[var(--base-blue)] p-3 transition-colors hover:bg-[var(--base-blue)]/80"
                >
                  <Checkbox
                    checked={teamIds.includes(employee.id)}
                    onCheckedChange={() => toggleTeam(employee.id)}
                  />
                  <EmployeeAvatar employee={employee} size="sm" />
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{employee.name}</p>
                    <p className="text-xs text-[var(--accent-blue)]">{employee.role}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {blockType === "cases" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-[var(--text-primary)]">Комбо из библиотеки</p>
            <VariantPicker
              variants={caseCombos}
              selectedId={selectedCaseComboId}
              onSelect={(combo) => setField("caseIds", resolveCaseComboCaseIds(combo, cases))}
            />
          </div>

          <div className="rounded-[var(--radius-control)] bg-[var(--base-blue)]/50 p-4">
            <p className="mb-3 text-sm font-medium text-[var(--text-primary)]">Подборка кейсов</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {cases.map((caseItem) => (
                <label
                  key={caseItem.id}
                  className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] bg-[var(--base-blue)] p-3 transition-colors hover:bg-[var(--base-blue)]/80"
                >
                  <Checkbox
                    checked={caseIds.includes(caseItem.id)}
                    onCheckedChange={() => toggleCase(caseItem.id)}
                  />
                  <div className="flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[var(--border-custom)] bg-white">
                    {caseItem.image ? (
                      <img src={caseItem.image} alt="" className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{caseItem.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                      {caseItem.description}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {blockType === "payment" && (
        <div className="rounded-[var(--radius-control)] bg-[var(--base-blue)] p-4">
          <PaymentScheduleFields
            format={paymentScheduleFormat}
            workStartDate={workStartDate}
            customRows={customPaymentRows}
            stages={allStages}
            showWorkStartDate={!isTemplate}
            onFormatChange={(format) => setField("paymentScheduleFormat", format)}
            onWorkStartDateChange={(value) => setField("workStartDate", value)}
            onCustomRowsChange={(rows) => setField("customPaymentRows", rows)}
          />
          {!isTemplate && allStages.length === 0 && (
            <p className="mt-3 text-xs text-[var(--text-secondary)]">
              Добавьте этапы на предыдущем шаге — без них график 50/50 не рассчитается
            </p>
          )}
        </div>
      )}

      {isLibraryDrivenContentStep(blockType) && !isCardsOnlyStep && (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-[var(--text-primary)]">Комбо из библиотеки</p>
            <VariantPicker
              variants={libraryVariants}
              selectedId={selectedVariantId}
              onSelect={selectVariant}
            />
          </div>

          <div className="rounded-[var(--radius-control)] bg-[var(--base-blue)]/50 p-4">
            <ContentBlockVariantEditor
              type={blockType}
              defaultContent={sectionContent}
              onChange={updateSectionContent}
            />
          </div>
        </div>
      )}

      {isCardsOnlyStep && specialOfferContent && (
        <div className="space-y-4">
          <p className="rounded-[var(--radius-control)] bg-[var(--base-blue)] px-3 py-2 text-sm text-[var(--text-secondary)]">
            Карточки подарков берутся из библиотеки. Выберите один подарок — только он попадёт в
            публичное КП.
          </p>

          <div className="space-y-2">
            <p className="text-sm font-medium text-[var(--text-primary)]">Подарок для этого КП</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {specialOfferContent.cards.map((card) => {
                const isSelected = specialOfferContent.selectedGiftId === card.id;

                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() =>
                      updateSectionContent({ ...sectionContent, selectedGiftId: card.id })
                    }
                    className={cn(
                      "rounded-[var(--radius-control)] border p-3 text-left transition-colors",
                      isSelected
                        ? "border-[var(--accent-blue)] bg-[var(--accent-light)]"
                        : "border-[var(--border-custom)] bg-white hover:border-[var(--accent-blue)]/40"
                    )}
                  >
                    <p className="text-sm font-medium text-[var(--text-primary)]">{card.title}</p>
                    {card.description ? (
                      <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                        {card.description}
                      </p>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-[var(--radius-control)] bg-[var(--base-blue)]/50 p-4">
            <ContentBlockVariantEditor
              type={blockType}
              defaultContent={sectionContent}
              onChange={updateSectionContent}
            />
          </div>
        </div>
      )}
    </div>
  );
}
