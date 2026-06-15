"use client";

import type { TextCpContentMode, TextCpStructureBlock } from "@/types";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { TextCpBlockEditor } from "./text-cp-block-editor";

interface TextCpStructureFieldsProps {
  mode: TextCpContentMode;
  blocks: TextCpStructureBlock[];
  generationPrompt: string;
  onModeChange: (mode: TextCpContentMode) => void;
  onBlocksChange: (blocks: TextCpStructureBlock[]) => void;
  onGenerationPromptChange: (value: string) => void;
}

export function TextCpStructureFields({
  mode,
  blocks,
  generationPrompt,
  onModeChange,
  onBlocksChange,
  onGenerationPromptChange,
}: TextCpStructureFieldsProps) {
  const isTemplateMode = mode === "template";

  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-full border border-[var(--border-custom)] bg-white/70 p-0.5">
        <button
          type="button"
          onClick={() => onModeChange("template")}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium transition-colors",
            isTemplateMode
              ? "bg-[var(--accent-blue)] text-white"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          Конструктор текста
        </button>
        <button
          type="button"
          onClick={() => onModeChange("prompt")}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium transition-colors",
            !isTemplateMode
              ? "bg-[var(--accent-blue)] text-white"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          Промпт для генерации
        </button>
      </div>

      {isTemplateMode ? (
        <TextCpBlockEditor blocks={blocks} onChange={onBlocksChange} />
      ) : (
        <div className="space-y-2">
          <Label htmlFor="text-cp-prompt">Промпт для генерации</Label>
          <Textarea
            id="text-cp-prompt"
            value={generationPrompt}
            onChange={(e) => onGenerationPromptChange(e.target.value)}
            placeholder="Опишите, как AI должен сформировать текстовый блок КП: структуру, тон, акценты"
            rows={6}
          />
        </div>
      )}
    </div>
  );
}
