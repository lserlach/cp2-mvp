"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useWizardStore, type WizardMode } from "@/stores/proposal-wizard-store";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { useDeal, useDealCalls } from "@/hooks/use-deal-store-data";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Check, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { toast } from "sonner";
import { WIZARD_STEPS, type WizardStepDef } from "./wizard-constants";
import { StepDealSelect } from "./step-deal-select";
import { StepSources } from "./step-sources";
import { StepAIAnalysis } from "./step-ai-analysis";
import { StepBasics } from "./step-basics";
import { StepTypeFormat } from "./step-type-format";
import { StepStructure } from "./step-structure";
import { StepTextCpStructure } from "./step-text-cp-structure";
import { StepPricing } from "./step-pricing";
import { StepExtra } from "./step-extra";
import { StepReview } from "./step-review";
import { StepPublish } from "./step-publish";

interface ProposalWizardProps {
  dealId?: string | null;
}

function isWizardStepSkipped(
  step: WizardStepDef,
  mode: WizardMode,
  linkedDealId?: string | null
) {
  if (mode === "auto" && step.skipInAuto) return true;
  if (mode === "manual" && step.skipInManual) return true;
  if (mode === "template" && (step.skipInTemplate || step.skipInManual)) return true;
  if (step.skipWhenDealLinked && linkedDealId) return true;
  return false;
}

export function ProposalWizard({ dealId: linkedDealId }: ProposalWizardProps) {
  const { currentStep, mode, dealId, proposalTitle, slug, setField, initWizard } = useWizardFields((s) => ({
    currentStep: s.currentStep,
    mode: s.mode,
    dealId: s.dealId,
    proposalTitle: s.proposalTitle,
    slug: s.slug,
    setField: s.setField,
    initWizard: s.initWizard,
  }));
  const deal = useDeal(dealId);
  const calls = useDealCalls(dealId);

  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const maxReachedStep = useMemo(
    () => Math.max(currentStep, ...completedSteps, mode === "manual" ? 9 : linkedDealId ? 1 : 0),
    [currentStep, completedSteps, mode, linkedDealId]
  );

  const progressPercent = Math.round(
    (completedSteps.length / WIZARD_STEPS.filter((s) => !isWizardStepSkipped(s, mode, linkedDealId)).length) *
      100
  );

  useEffect(() => {
    if (linkedDealId && !dealId && mode !== "template") {
      initWizard(linkedDealId, mode);
    }
  }, [linkedDealId, dealId, mode, initWizard]);

  useEffect(() => {
    if (dealId && calls.length > 0) {
      const processed = calls.filter((c) => c.analysis || c.processingStatus === "processed");
      if (processed.length > 0) {
        const { includedCalls } = useWizardStore.getState();
        if (includedCalls.length === 0) {
          setField("includedCalls", processed.map((c) => c.id));
        }
      }
    }
  }, [dealId, calls, setField]);

  const markStepCompleted = useCallback((step: number) => {
    setCompletedSteps((prev) => (prev.includes(step) ? prev : [...prev, step]));
  }, []);

  const canNavigateTo = (stepId: number) => {
    const step = WIZARD_STEPS.find((s) => s.id === stepId);
    if (step && isWizardStepSkipped(step, mode, linkedDealId)) return false;
    return completedSteps.includes(stepId) || stepId <= maxReachedStep;
  };

  const goToStep = (stepId: number) => {
    if (!canNavigateTo(stepId)) return;
    setField("currentStep", stepId);
  };

  const goNext = () => {
    if (currentStep === 0 && !dealId) {
      toast.error("Выберите сделку");
      return;
    }
    if (currentStep === 9) {
      if (!proposalTitle.trim()) {
        toast.error("Введите название КП");
        return;
      }
      if (!slug.trim()) {
        toast.error("Введите slug для URL");
        return;
      }
    }

    if (currentStep === 5) {
      const { stageBlocks, activeStageBlockId, stages, setField } = useWizardStore.getState();
      const syncedBlocks =
        stageBlocks.length > 0
          ? stageBlocks.map((block) =>
              block.id === activeStageBlockId ? { ...block, stages } : block
            )
          : [];
      setField("stageBlocks", syncedBlocks);
      if (syncedBlocks.length === 0) {
        setField("stages", []);
        setField("activeStageBlockId", null);
      }
    }

    markStepCompleted(currentStep);
    const currentIndex = WIZARD_STEPS.findIndex((s) => s.id === currentStep);
    let nextIndex = currentIndex + 1;
    while (nextIndex < WIZARD_STEPS.length) {
      const nextStep = WIZARD_STEPS[nextIndex];
      if (isWizardStepSkipped(nextStep, mode, linkedDealId)) {
        nextIndex++;
        continue;
      }
      setField("currentStep", nextStep.id);
      return;
    }
  };

  const goBack = () => {
    const currentIndex = WIZARD_STEPS.findIndex((s) => s.id === currentStep);
    let prevIndex = currentIndex - 1;
    while (prevIndex >= 0) {
      const prevStep = WIZARD_STEPS[prevIndex];
      if (isWizardStepSkipped(prevStep, mode, linkedDealId)) {
        prevIndex--;
        continue;
      }
      setField("currentStep", prevStep.id);
      return;
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <StepDealSelect />;
      case 1:
        return <StepSources />;
      case 2:
        return <StepAIAnalysis />;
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
      case 6:
        return <StepExtra />;
      case 7:
        return <StepReview />;
      case 8:
        return <StepPublish completedSteps={completedSteps} />;
      default:
        return <StepSources />;
    }
  };

  const isFirstStep =
    mode === "manual" ? currentStep === 9 : linkedDealId ? currentStep === 1 : currentStep === 0;
  const isLastStep = currentStep === 8;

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
            {WIZARD_STEPS.filter((step) => !isWizardStepSkipped(step, mode, linkedDealId)).map(
              (step, index) => {
                const isActive = currentStep === step.id;
                const isCompleted = completedSteps.includes(step.id);
                const isClickable = canNavigateTo(step.id);
                const Icon = step.icon;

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
                        <p className="truncate font-medium">{step.title}</p>
                        <p className="truncate text-xs opacity-70">{step.description}</p>
                      </div>
                      <Icon className="size-4 shrink-0 opacity-50" />
                    </button>
                  </li>
                );
              }
            )}
          </ul>
        </nav>

        {deal && (
          <div className="app-card shrink-0 p-4 text-sm">
            <p className="font-medium text-[var(--accent-blue)]">{deal.projectName}</p>
            <p className="text-xs text-[var(--text-secondary)]">{deal.clientName}</p>
          </div>
        )}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="app-panel flex min-h-0 flex-1 flex-col overflow-hidden p-6">
          <div className="min-h-0 flex-1 overflow-y-auto p-3">{renderStep()}</div>
        </div>

        {!isLastStep && (
          <div className="mt-4 flex shrink-0 items-center justify-between">
            <Button variant="outline" onClick={goBack} disabled={isFirstStep}>
              <CaretLeft className="size-4" />
              Назад
            </Button>
            <Button onClick={goNext}>
              Далее
              <CaretRight className="size-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
