"use client";

import { useEffect, useMemo } from "react";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { useLibraryStore } from "@/stores/library-store";
import { useWizardStore } from "@/stores/proposal-wizard-store";
import { cloneTextCpBlocksFromVariantContent } from "@/lib/library/content-text-variant";
import { WIZARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { FormField } from "@/components/ui/form-field";
import { TextCpStructureFields } from "./text-cp-structure-fields";
import { TextCpTemplatePicker } from "./text-cp-template-picker";
import type { ContentBlock } from "@/types";

export function StepTextCpStructure() {
  const { mode, textCpBlocks, sectionContentBlockIds, setField } = useWizardFields((s) => ({
    mode: s.mode,
    textCpBlocks: s.textCpBlocks,
    sectionContentBlockIds: s.sectionContentBlockIds,
    setField: s.setField,
  }));

  const contentBlocks = useLibraryStore((s) => s.contentBlocks);

  const isTemplate = mode === "template";
  const textVariants = useMemo(
    () => contentBlocks.filter((block) => block.type === "text"),
    [contentBlocks]
  );
  const selectedTemplateId = sectionContentBlockIds.text;

  const applyTextTemplate = (variant: ContentBlock) => {
    setField("sectionContentBlockIds", {
      ...sectionContentBlockIds,
      text: variant.id,
    });
    setField("textCpBlocks", cloneTextCpBlocksFromVariantContent(variant.defaultContent));
    setField("textCpContentMode", "template");
  };

  useEffect(() => {
    if (isTemplate || textVariants.length === 0) return;

    const currentState = useWizardStore.getState();
    if (currentState.sectionContentBlockIds.text) return;

    if (currentState.textCpBlocks.length > 0) return;

    const firstVariant = textVariants[0];
    setField("sectionContentBlockIds", {
      ...currentState.sectionContentBlockIds,
      text: firstVariant.id,
    });
    setField("textCpBlocks", cloneTextCpBlocksFromVariantContent(firstVariant.defaultContent));
  }, [isTemplate, setField, textVariants]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Текстовое наполнение</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {isTemplate
            ? "Каждый текстовый блок — одно поле: заголовки, форматирование и списки внутри. Можно один блок на весь текст или несколько — по смыслу."
            : "Выберите шаблон из библиотеки или соберите текстовые блоки вручную."}
        </p>
      </div>

      {!isTemplate ? (
        <FormField label="Шаблон текстового наполнения" hint={WIZARD_FIELD_HINTS.textCpTemplate}>
          <TextCpTemplatePicker
            variants={textVariants}
            selectedId={selectedTemplateId}
            onSelect={applyTextTemplate}
          />
        </FormField>
      ) : null}

      <FormField
        label={isTemplate ? "Текстовые блоки шаблона" : "Содержимое раздела"}
        hint={
          isTemplate
            ? "Блоки сохранятся в шаблоне КП и подставятся при создании новых предложений."
            : "Отредактируйте текст после выбора шаблона или добавьте блоки с нуля."
        }
      >
        <TextCpStructureFields
          blocks={textCpBlocks}
          onBlocksChange={(blocks) => setField("textCpBlocks", blocks)}
        />
      </FormField>
    </div>
  );
}
