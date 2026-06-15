"use client";

import { useMemo } from "react";
import { parseNotionSummary } from "@/lib/calls/notion-summary";

function renderItemText(text: string) {
  const mentionRegex = /(@[А-Яа-яЁёA-Za-z]+(?:\s[А-Яа-яЁёA-Za-z]+)?)/g;
  const parts = text.split(mentionRegex);
  return parts.map((part, index) =>
    part.startsWith("@") ? (
      <span key={index} className="font-medium text-[var(--accent-blue)]">
        {part}
      </span>
    ) : (
      part
    )
  );
}

interface CallSummaryContentProps {
  markdown: string;
}

export function CallSummaryContent({ markdown }: CallSummaryContentProps) {
  const sections = useMemo(() => parseNotionSummary(markdown), [markdown]);

  if (sections.length === 0) {
    return (
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-primary)]">{markdown}</p>
    );
  }

  return (
    <div className="space-y-5">
      {sections.map((section) => (
        <section key={section.title}>
          <h3 className="mb-2.5 text-sm font-semibold text-[var(--text-primary)]">{section.title}</h3>
          <ul className="space-y-2">
            {section.items.map((item, index) => (
              <li key={`${section.title}-${index}`} className="flex gap-2.5 text-sm leading-relaxed text-[var(--text-primary)]">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-[var(--accent-blue)]" aria-hidden />
                <span>{renderItemText(item.text)}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
