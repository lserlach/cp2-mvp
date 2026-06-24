"use client";

import { Suspense, useEffect } from "react";
import { useWizardStore } from "@/stores/proposal-wizard-store";
import { ProposalWizard } from "@/components/proposals/wizard/proposal-wizard";

function NewProposalContent() {
  const initWizard = useWizardStore((s) => s.initWizard);

  useEffect(() => {
    initWizard(null, "manual");
  }, [initWizard]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
      <div className="shrink-0">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Создание КП</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Мастер создания коммерческого предложения
        </p>
      </div>
      <ProposalWizard />
    </div>
  );
}

export default function NewProposalPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[var(--text-secondary)]">Загрузка...</div>}>
      <NewProposalContent />
    </Suspense>
  );
}
