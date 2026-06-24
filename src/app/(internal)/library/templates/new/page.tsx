"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useWizardStore } from "@/stores/proposal-wizard-store";
import { TemplateWizard } from "@/components/library/template-wizard";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "@phosphor-icons/react";

export default function NewTemplatePage() {
  const router = useRouter();
  const initTemplateWizard = useWizardStore((s) => s.initTemplateWizard);
  useEffect(() => {
    initTemplateWizard();
  }, [initTemplateWizard]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
      <div className="flex shrink-0 items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Создание шаблона</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Настройте шаблон так же, как при ручном создании КП
          </p>
        </div>
        <Button variant="outline" onClick={() => router.push("/library/templates")}>
          <ArrowLeft className="size-4" />
          К библиотеке
        </Button>
      </div>
      <TemplateWizard />
    </div>
  );
}
