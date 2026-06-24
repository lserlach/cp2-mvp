"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useWizardStore, type WizardMode } from "@/stores/proposal-wizard-store";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { useProposalsStore } from "@/stores/proposals-store";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Check, CaretLeft, CaretRight, RocketLaunch } from "@phosphor-icons/react";
import { toast } from "sonner";
import { getPublicProposalUrl } from "@/lib/proposal-url";
import { saveAndPublishFromWizard } from "@/lib/proposals/wizard-publish";
import { WIZARD_STEPS, type WizardStepDef } from "./wizard-constants";
import { StepBasics } from "./step-basics";
import { StepTypeFormat } from "./step-type-format";
import { StepStructure } from "./step-structure";
import { StepTextCpStructure } from "./step-text-cp-structure";
import { StepPricing } from "./step-pricing";
import { buildWizardStepSequence, getBlockTypeForWizardContentStep } from "@/lib/proposals/wizard-content-steps";
import { StepContentBlock } from "./step-content-block";
import { StepReview } from "./step-review";

function isWizardStepSkipped(step: WizardStepDef, mode: WizardMode) {
  if (mode === "template" && (step.skipInTemplate || step.skipInManual)) return true;
  return false;
}

interface ProposalWizardProps {
  variant?: "create" | "edit";
}

export function ProposalWizard({ variant = "create" }: ProposalWizardProps) {
  const router = useRouter();
  const createProposal = useProposalsStore((s) => s.createProposal);
  const updateProposal = useProposalsStore((s) => s.updateProposal);
  const getProposal = useProposalsStore((s) => s.getProposal);
  const { currentStep, mode, proposalTitle, slug, sections, proposalId, setField } = useWizardFields((s) => ({
    currentStep: s.currentStep,
    mode: s.mode,
    proposalTitle: s.proposalTitle,
    slug: s.slug,
    sections: s.sections,
    proposalId: s.proposalId,
    setField: s.setField,
  }));

  const isEditMode = variant === "edit" || mode === "edit";
  const [completedSteps, setCompletedSteps] = useState<number[]>(() => (isEditMode ? WIZARD_STEPS.map((step) => step.id) : []));
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const visibleSteps = useMemo(
    () =>
      buildWizardStepSequence(
        WIZARD_STEPS.filter((step) => !isWizardStepSkipped(step, mode)),
        sections,
        { omitStepIds: [6, 8] }
      ),
    [mode, sections]
  );
  const firstStepId = visibleSteps[0]?.id ?? 9;
  const lastStepId = visibleSteps[visibleSteps.length - 1]?.id ?? 7;

  const maxReachedStep = useMemo(
    () => (isEditMode ? lastStepId : Math.max(currentStep, ...completedSteps, firstStepId)),
    [completedSteps, currentStep, firstStepId, isEditMode, lastStepId]
  );

  const progressPercent = isEditMode
    ? 100
    : Math.round((completedSteps.length / visibleSteps.length) * 100);
  const proposalUrl = getPublicProposalUrl(slug || "draft");

  const markStepCompleted = useCallback((step: number) => {
    setCompletedSteps((prev) => (prev.includes(step) ? prev : [...prev, step]));
  }, []);

  const canNavigateTo = (stepId: number) => {
    if (!visibleSteps.some((step) => step.id === stepId)) return false;
    if (isEditMode) return true;
    return completedSteps.includes(stepId) || stepId <= maxReachedStep;
  };

  const goToStep = (stepId: number) => {
    if (!canNavigateTo(stepId)) return;
    setField("currentStep", stepId);
  };

  const validateBasics = () => {
    if (!proposalTitle.trim()) {
      toast.error("Введите название КП");
      return false;
    }
    if (!slug.trim()) {
      toast.error("Введите slug для URL");
      return false;
    }
    return true;
  };

  const syncPricingStep = () => {
    const { stageBlocks, activeStageBlockId, stages, setField: setWizardField } = useWizardStore.getState();
    const syncedBlocks =
      stageBlocks.length > 0
        ? stageBlocks.map((block) =>
            block.id === activeStageBlockId ? { ...block, stages } : block
          )
        : [];
    setWizardField("stageBlocks", syncedBlocks);
    if (syncedBlocks.length === 0) {
      setWizardField("stages", []);
      setWizardField("activeStageBlockId", null);
    }
  };

  const goNext = () => {
    if (currentStep === 9 && !validateBasics()) return;
    if (currentStep === 5) syncPricingStep();

    markStepCompleted(currentStep);
    const currentIndex = visibleSteps.findIndex((step) => step.id === currentStep);
    const nextStep = visibleSteps[currentIndex + 1];
    if (nextStep) {
      setField("currentStep", nextStep.id);
    }
  };

  const goBack = () => {
    const currentIndex = visibleSteps.findIndex((step) => step.id === currentStep);
    const prevStep = visibleSteps[currentIndex - 1];
    if (prevStep) {
      setField("currentStep", prevStep.id);
    }
  };

  const handleSaveAndPublish = () => {
    if (!validateBasics()) return;

    const wizard = useWizardStore.getState();
    const existingProposal = proposalId ? getProposal(proposalId) : undefined;
    const clientName = existingProposal?.clientName ?? "Клиент";
    const payload = saveAndPublishFromWizard(wizard, completedSteps, clientName);

    setPublishing(true);

    let savedProposalId = proposalId;
    if (savedProposalId) {
      updateProposal(savedProposalId, payload);
    } else {
      savedProposalId = createProposal(payload);
      setField("proposalId", savedProposalId);
    }

    setField("generatedBlocks", payload.blocks);
    markStepCompleted(currentStep);
    setPublishing(false);
    setPublishOpen(false);

    if (isEditMode) {
      toast.success("КП сохранено и опубликовано");
      return;
    }

    wizard.reset();
    toast.success("КП опубликовано");
    router.push(`/proposals/${savedProposalId}/edit`);
  };

  const renderStep = () => {
    const contentBlockType = getBlockTypeForWizardContentStep(currentStep);
    if (contentBlockType) {
      return <StepContentBlock blockType={contentBlockType} />;
    }

    switch (currentStep) {
      case 9:
        return <StepBasics />;
      case 3:
        return <StepTypeFormat />;
      case 4:
        return <StepStructure />;
      case 10:
        return <StepTextCpStructure />;
      case 5:
        return <StepPricing />;
      case 7:
        return <StepReview />;
      default:
        return <StepBasics />;
    }
  };

  const isFirstStep = currentStep === firstStepId;
  const isLastStep = currentStep === lastStepId;

  return (
    <div className="flex min-h-0 flex-1 gap-6 overflow-hidden">
      <aside className="flex w-64 shrink-0 flex-col gap-4 overflow-hidden">
        <div className="app-panel shrink-0 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Прогресс</span>
            <span className="text-sm font-bold text-[var(--accent-blue)]">{progressPercent}%</span>
          </div>
          <Progress value={progressPercent} className="h-2" />
        </div>

        <nav className="app-panel min-h-0 flex-1 overflow-y-auto p-3">
          <ul className="space-y-1">
            {visibleSteps.map((step, index) => {
              const isActive = currentStep === step.id;
              const isCompleted = completedSteps.includes(step.id);
              const isClickable = canNavigateTo(step.id);
              const Icon = step.icon;
              const stepTitle = step.title;
              const stepDescription = step.description;

              return (
                <li key={step.id}>
                  <button
                    type="button"
                    disabled={!isClickable}
                    onClick={() => goToStep(step.id)}
                    className={`flex w-full items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-left text-sm transition-colors ${
                      isActive
                        ? "bg-[var(--accent-light)] text-[var(--accent-blue)]"
                        : isClickable
                          ? "text-[var(--text-primary)] hover:bg-[var(--bg-app)]"
                          : "cursor-not-allowed text-[var(--text-secondary)] opacity-50"
                    }`}
                  >
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                        isCompleted
                          ? "bg-[var(--accent-blue)] text-white"
                          : isActive
                            ? "bg-[var(--accent-blue)] text-white"
                            : "bg-[var(--bg-app)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {isCompleted ? <Check className="size-2.5" weight="bold" /> : index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{stepTitle}</p>
                      <p className="truncate text-xs opacity-70">{stepDescription}</p>
                    </div>
                    <Icon className="size-4 shrink-0 opacity-50" />
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="app-panel flex min-h-0 flex-1 flex-col overflow-hidden p-6">
          <div className="min-h-0 flex-1 overflow-y-auto p-3">{renderStep()}</div>
        </div>

        <div className="mt-4 flex shrink-0 items-center justify-between gap-3">
          <Button variant="outline" onClick={goBack} disabled={isFirstStep}>
            <CaretLeft className="size-4" />
            Назад
          </Button>

          <div className="flex items-center gap-2">
            {!isLastStep && (
              <Button variant="outline" onClick={goNext}>
                Далее
                <CaretRight className="size-4" />
              </Button>
            )}
            {(isEditMode || isLastStep) && (
              <Button onClick={() => setPublishOpen(true)} disabled={publishing}>
                <RocketLaunch className="size-4" />
                {isEditMode ? "Сохранить и опубликовать" : "Опубликовать"}
              </Button>
            )}
          </div>
        </div>
      </div>

      <Dialog open={publishOpen} onOpenChange={setPublishOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Сохранить и опубликовать КП?" : "Опубликовать КП?"}</DialogTitle>
            <DialogDescription>
              КП станет доступно по ссылке {proposalUrl}. Клиент сможет просматривать и скачивать PDF.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPublishOpen(false)}>
              Отмена
            </Button>
            <Button onClick={handleSaveAndPublish} disabled={publishing}>
              {publishing ? "Сохранение…" : isEditMode ? "Сохранить и опубликовать" : "Опубликовать"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
