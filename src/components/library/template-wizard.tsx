"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useWizardStore, type WizardMode } from "@/stores/proposal-wizard-store";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Check, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { toast } from "sonner";
import { WIZARD_STEPS, type WizardStepDef } from "@/components/proposals/wizard/wizard-constants";
import { StepBasics } from "@/components/proposals/wizard/step-basics";
import { StepTextCpStructure } from "@/components/proposals/wizard/step-text-cp-structure";
import { StepStructure } from "@/components/proposals/wizard/step-structure";
import { StepTemplateVariantEditor } from "@/components/proposals/wizard/step-template-variant-editor";
import { StepExtra } from "@/components/proposals/wizard/step-extra";
import { StepReview } from "@/components/proposals/wizard/step-review";
import { StepTemplateSave } from "@/components/proposals/wizard/step-template-save";

function isTemplateStepSkipped(step: WizardStepDef) {
  return Boolean(step.skipInTemplate);
}

function getStepLabel(step: WizardStepDef) {
  return {
    title: step.templateTitle ?? step.title,
    description: step.templateDescription ?? step.description,
  };
}

export function TemplateWizard() {
  const router = useRouter();
  const { currentStep, proposalTitle, templateDescription, setField } = useWizardFields((s) => ({
    currentStep: s.currentStep,
    proposalTitle: s.proposalTitle,
    templateDescription: s.templateDescription,
    setField: s.setField,
  }));

  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const activeSteps = useMemo(
    () => WIZARD_STEPS.filter((step) => !isTemplateStepSkipped(step)),
    []
  );

  const maxReachedStep = useMemo(
    () => Math.max(currentStep, ...completedSteps, 9),
    [currentStep, completedSteps]
  );

  const progressPercent = Math.round((completedSteps.length / activeSteps.length) * 100);

  const markStepCompleted = useCallback((step: number) => {
    setCompletedSteps((prev) => (prev.includes(step) ? prev : [...prev, step]));
  }, []);

  const canNavigateTo = (stepId: number) =>
    completedSteps.includes(stepId) || stepId <= maxReachedStep;

  const goToStep = (stepId: number) => {
    if (!canNavigateTo(stepId)) return;
    setField("currentStep", stepId);
  };

  const goNext = () => {
    if (currentStep === 9) {
      if (!proposalTitle.trim()) {
        toast.error("Введите название шаблона");
        return;
      }
      if (!templateDescription.trim()) {
        toast.error("Введите описание шаблона");
        return;
      }
    }
    if (currentStep === 5) {
      // Groups commit directly to templateVariants / stageBlocks in the editor.
    }

    markStepCompleted(currentStep);
    const currentIndex = WIZARD_STEPS.findIndex((s) => s.id === currentStep);
    let nextIndex = currentIndex + 1;
    while (nextIndex < WIZARD_STEPS.length) {
      const nextStep = WIZARD_STEPS[nextIndex];
      if (isTemplateStepSkipped(nextStep)) {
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
      if (isTemplateStepSkipped(prevStep)) {
        prevIndex--;
        continue;
      }
      setField("currentStep", prevStep.id);
      return;
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 9:
        return <StepBasics />;
      case 10:
        return <StepTextCpStructure />;
      case 4:
        return <StepStructure />;
      case 5:
        return <StepTemplateVariantEditor />;
      case 6:
        return <StepExtra />;
      case 7:
        return <StepReview />;
      case 8:
        return <StepTemplateSave onDone={() => router.push("/library")} />;
      default:
        return <StepBasics />;
    }
  };

  const isFirstStep = currentStep === 9;
  const isLastStep = currentStep === 8;

  useEffect(() => {
    setCompletedSteps([]);
  }, []);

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
            {activeSteps.map((step, index) => {
              const isActive = currentStep === step.id;
              const isCompleted = completedSteps.includes(step.id);
              const isClickable = canNavigateTo(step.id);
              const Icon = step.icon;
              const label = getStepLabel(step);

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
                      <p className="truncate font-medium">{label.title}</p>
                      <p className="truncate text-xs opacity-70">{label.description}</p>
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
