import type { CallAnalysis } from "@/types";

export interface NotionSummarySection {
  title: string;
  items: NotionSummaryItem[];
}

export interface NotionSummaryItem {
  text: string;
  checked?: boolean;
}

interface BuildNotionSummaryOptions {
  assignee?: string;
}

export function buildNotionStyleSummary(
  analysis: Omit<CallAnalysis, "clientAgenda">,
  options: BuildNotionSummaryOptions = {}
): string {
  const assignee = options.assignee ?? "Пётр Шпис";
  const blocks: string[] = [];

  const actionItems: string[] = [];
  if (analysis.nextStep) {
    const step = analysis.nextStep.charAt(0).toLowerCase() + analysis.nextStep.slice(1);
    actionItems.push(`- [ ] @${assignee} ${step}`);
  }
  for (const agreement of analysis.agreements) {
    actionItems.push(`- [ ] ${agreement}`);
  }
  if (actionItems.length > 0) {
    blocks.push("### Действия и следующие шаги", "", ...actionItems, "");
  }

  if (analysis.clientTasks.length > 0) {
    blocks.push(
      "### Обзор проекта",
      "",
      ...analysis.clientTasks.map((task) => `- ${task}`),
      ""
    );
  }

  if (analysis.functionality.length > 0) {
    blocks.push(
      "### Функционал и требования",
      "",
      ...analysis.functionality.map((item) => `- ${item}`),
      ""
    );
  }

  if (analysis.objections.length > 0) {
    blocks.push(
      "### Возражения и риски",
      "",
      ...analysis.objections.map((item) => `- ${item}`),
      ""
    );
  }

  if (analysis.workFormat) {
    blocks.push("### Методология разработки", "", `- ${analysis.workFormat}`, "");
  }

  blocks.push(
    "### Стоимость и сроки",
    "",
    `- Бюджет клиента: ${analysis.budget}`,
    `- Оценка менеджера: ${analysis.managerPrice}`,
    `- Сроки: ${analysis.deadlines}`,
    ""
  );

  if (analysis.unansweredQuestions.length > 0) {
    blocks.push(
      "### Открытые вопросы",
      "",
      ...analysis.unansweredQuestions.map((item) => `- ${item}`),
      ""
    );
  }

  return blocks.join("\n").trim();
}

export function parseNotionSummary(markdown: string): NotionSummarySection[] {
  const sections: NotionSummarySection[] = [];
  let current: NotionSummarySection | null = null;

  for (const rawLine of markdown.split("\n")) {
    const line = rawLine.trimEnd();

    if (line.startsWith("### ")) {
      if (current) sections.push(current);
      current = { title: line.slice(4).trim(), items: [] };
      continue;
    }

    if (!current || !line.trim()) continue;

    const checkboxMatch = line.match(/^- \[([ xX])\]\s*(.+)$/);
    if (checkboxMatch) {
      current.items.push({
        text: checkboxMatch[2].trim(),
        checked: checkboxMatch[1].toLowerCase() === "x",
      });
      continue;
    }

    if (line.startsWith("- ")) {
      current.items.push({ text: line.slice(2).trim() });
    }
  }

  if (current) sections.push(current);
  return sections;
}
