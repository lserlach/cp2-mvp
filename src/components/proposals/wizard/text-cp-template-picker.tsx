"use client";

import type { ContentBlock } from "@/types";
import { formatTextBlocksCount, resolveTextVariantBlocks } from "@/lib/library/content-text-variant";
import { cn } from "@/lib/utils";

interface TextCpTemplatePickerProps {
  variants: ContentBlock[];
  selectedId?: string;
  onSelect: (variant: ContentBlock) => void;
}

export function TextCpTemplatePicker({ variants, selectedId, onSelect }: TextCpTemplatePickerProps) {
  if (variants.length === 0) {
    return (
      <p className="rounded-[var(--radius-control)] bg-[var(--base-blue)] px-3 py-2 text-sm text-[var(--text-secondary)]">
        В библиотеке пока нет текстовых шаблонов. Добавьте варианты в разделе «Текстовое описание КП» или
        соберите блоки вручную ниже.
      </p>
    );
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {variants.map((variant) => {
        const isSelected = selectedId === variant.id;
        const blockCount = resolveTextVariantBlocks(variant.defaultContent).length;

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
            <p className="mt-2 text-xs text-[var(--text-secondary)]">{formatTextBlocksCount(blockCount)}</p>
          </button>
        );
      })}
    </div>
  );
}
