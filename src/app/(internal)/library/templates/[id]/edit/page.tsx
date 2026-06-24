"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useWizardStore } from "@/stores/proposal-wizard-store";
import { useLibraryStore } from "@/stores/library-store";
import { normalizeServiceTemplate, templateToWizardState } from "@/lib/proposals/service-template";
import { TemplateWizard } from "@/components/library/template-wizard";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "@phosphor-icons/react";

export default function EditTemplatePage() {
  const router = useRouter();
  const params = useParams();
  const templateId = typeof params.id === "string" ? params.id : "";

  const initTemplateWizard = useWizardStore((s) => s.initTemplateWizard);
  const mode = useWizardStore((s) => s.mode);
  const editingTemplateId = useWizardStore((s) => s.editingTemplateId);
  const template = useLibraryStore((s) => s.templates.find((item) => item.id === templateId));

  useEffect(() => {
    if (!template) return;
    if (mode !== "template" || editingTemplateId !== templateId) {
      const library = useLibraryStore.getState();
      const normalized = normalizeServiceTemplate(template);
      initTemplateWizard({
        ...templateToWizardState(normalized, {
          stages: library.stages,
          employees: library.employees,
          contentBlocks: library.contentBlocks,
          contentCards: library.contentCards,
          mediaAssets: library.mediaAssets,
        }),
        editingTemplateId: normalized.id,
      });
    }
  }, [template, templateId, initTemplateWizard, mode, editingTemplateId]);

  if (!template) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-[var(--text-secondary)]">Шаблон не найден</p>
        <Button variant="outline" onClick={() => router.push("/library/templates")}>
          <ArrowLeft className="size-4" />
          К шаблонам
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
      <div className="flex shrink-0 items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Редактирование шаблона</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{template.name}</p>
        </div>
        <Button variant="outline" onClick={() => router.push("/library/templates")}>
          <ArrowLeft className="size-4" />
          К шаблонам
        </Button>
      </div>
      <TemplateWizard />
    </div>
  );
}
