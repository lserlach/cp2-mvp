"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  TEXT_CP_INLINE_FORMATS,
  type TextCpInlineFormat,
} from "@/lib/proposals/text-cp-formatting";
import { htmlToTextCpMarkup, textCpMarkupToHtml } from "@/lib/proposals/text-cp-markdown";
import { ListBullets, ListNumbers, TextHOne, TextHThree, TextHTwo } from "@phosphor-icons/react";

interface TextCpRichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minRows?: number;
}

const HEADING_ACTIONS = [
  { level: 1, label: "H1", icon: TextHOne, ariaLabel: "Заголовок 1 уровня" },
  { level: 2, label: "H2", icon: TextHTwo, ariaLabel: "Заголовок 2 уровня" },
  { level: 3, label: "H3", icon: TextHThree, ariaLabel: "Заголовок 3 уровня" },
] as const;

export function TextCpRichTextEditor({
  value,
  onChange,
  placeholder = "Введите текст: заголовки, абзацы, списки, форматирование…",
  minRows = 8,
}: TextCpRichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastValueRef = useRef(value);
  const isInitializedRef = useRef(false);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    if (!isInitializedRef.current || value !== lastValueRef.current) {
      editor.innerHTML = value ? textCpMarkupToHtml(value) : "";
      lastValueRef.current = value;
      isInitializedRef.current = true;
    }
  }, [value]);

  const syncMarkup = () => {
    const editor = editorRef.current;
    if (!editor) return;

    const markup = htmlToTextCpMarkup(editor.innerHTML);
    lastValueRef.current = markup;
    onChange(markup);
  };

  const applyFormat = (command: TextCpInlineFormat["command"]) => {
    editorRef.current?.focus();
    document.execCommand(command);
    syncMarkup();
  };

  const applyHeading = (level: 1 | 2 | 3) => {
    editorRef.current?.focus();
    document.execCommand("formatBlock", false, `h${level}`);
    syncMarkup();
  };

  const applyList = (ordered: boolean) => {
    editorRef.current?.focus();
    document.execCommand(ordered ? "insertOrderedList" : "insertUnorderedList");
    syncMarkup();
  };

  const minHeight = minRows * 24;

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border-custom)] bg-white">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-[var(--border-custom)] bg-[var(--base-blue)]/30 px-2 py-1.5">
        {HEADING_ACTIONS.map(({ level, label, icon: Icon, ariaLabel }) => (
          <button
            key={level}
            type="button"
            aria-label={ariaLabel}
            title={ariaLabel}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => applyHeading(level)}
            className="flex size-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-white hover:text-[var(--text-primary)]"
          >
            <Icon className="size-4" weight="bold" />
            <span className="sr-only">{label}</span>
          </button>
        ))}

        <span className="mx-1 h-5 w-px bg-[var(--border-custom)]" aria-hidden />

        {TEXT_CP_INLINE_FORMATS.map((format) => (
          <button
            key={format.id}
            type="button"
            aria-label={format.ariaLabel}
            title={format.ariaLabel}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => applyFormat(format.command)}
            className={cn(
              "flex size-8 items-center justify-center rounded-md text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:bg-white hover:text-[var(--text-primary)]",
              format.id === "bold" && "font-bold",
              format.id === "italic" && "italic",
              format.id === "underline" && "underline",
              format.id === "strike" && "line-through"
            )}
          >
            {format.label}
          </button>
        ))}

        <span className="mx-1 h-5 w-px bg-[var(--border-custom)]" aria-hidden />

        <button
          type="button"
          aria-label="Маркированный список"
          title="Маркированный список"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => applyList(false)}
          className="flex size-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-white hover:text-[var(--text-primary)]"
        >
          <ListBullets className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Нумерованный список"
          title="Нумерованный список"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => applyList(true)}
          className="flex size-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-white hover:text-[var(--text-primary)]"
        >
          <ListNumbers className="size-4" />
        </button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Текстовый блок"
        data-placeholder={placeholder}
        onInput={syncMarkup}
        onBlur={syncMarkup}
        style={{ minHeight }}
        className={cn(
          "px-4 py-3 text-sm leading-relaxed text-[var(--text-primary)] outline-none",
          "empty:before:text-[var(--text-secondary)] empty:before:content-[attr(data-placeholder)]",
          "[&_h1]:mb-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:tracking-tight",
          "[&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight",
          "[&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-semibold",
          "[&_p]:mb-2 [&_p:last-child]:mb-0",
          "[&_ul]:mb-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5",
          "[&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5",
          "[&_strong]:font-semibold [&_em]:italic [&_u]:underline [&_del]:line-through"
        )}
      />
    </div>
  );
}
