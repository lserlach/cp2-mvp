"use client";

import { useWizardFields } from "@/hooks/use-wizard-store";
import type { TextCpContentMode } from "@/types";
import { TextCpStructureFields } from "./text-cp-structure-fields";

export function StepTextCpStructure() {
  const { mode, textCpContentMode, textCpBlocks, textCpGenerationPrompt, setField } = useWizardFields((s) => ({
    mode: s.mode,
    textCpContentMode: s.textCpContentMode,
    textCpBlocks: s.textCpBlocks,
    textCpGenerationPrompt: s.textCpGenerationPrompt,
    setField: s.setField,
  }));

  const isTemplate = mode === "template";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Текстовое наполнение</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {isTemplate
            ? "Каждый текстовый блок — одно поле: заголовки, форматирование и списки внутри. Можно один блок на весь текст или несколько — по смыслу"
            : "Настройте раздел «Текстовое описание КП»: отредактируйте блоки из шаблона или соберите содержимое вручную"}
        </p>
      </div>

      <TextCpStructureFields
        mode={textCpContentMode}
        blocks={textCpBlocks}
        generationPrompt={textCpGenerationPrompt}
        onModeChange={(mode: TextCpContentMode) => setField("textCpContentMode", mode)}
        onBlocksChange={(blocks) => setField("textCpBlocks", blocks)}
        onGenerationPromptChange={(value) => setField("textCpGenerationPrompt", value)}
      />
    </div>
  );
}
