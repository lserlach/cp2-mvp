import type { TextCpContentMode, TextCpSegment, TextCpSegmentType, TextCpStructureBlock } from "@/types";
import { generateId } from "@/lib/store-utils";
import { isLegacyMarkdownTextCpBlock } from "@/lib/proposals/text-cp-formatting";
import {
  parseMarkdownToTextCpSegments,
  segmentsToMarkdown,
} from "@/lib/proposals/text-cp-markdown";

export const TEXT_CP_SEGMENT_TYPE_LABELS: Record<TextCpSegmentType, string> = {
  heading: "Заголовок",
  paragraph: "Текст",
  "bullet-list": "Маркированный список",
  "numbered-list": "Нумерованный список",
};

export const DEFAULT_TEXT_CP_BODY_TEMPLATE = `Проект «{{projectName}}» для {{clientName}}.

## Запрос клиента
{{clientWants}}

## Формат работы
{{workFormat}}

## Функциональность
{{mainFunctionality}}`;

export const DEFAULT_TEXT_CP_GENERATION_PROMPT =
  "Сформируй структурированное описание КП: контекст проекта, ценность для клиента, ключевые этапы и ожидаемый результат. Тон — деловой и конкретный.";

export interface TextCpStructureContext {
  clientName?: string;
  projectName?: string;
  workFormat?: string;
  clientWants?: string;
  mainFunctionality?: string;
  budgetHint?: string;
  timelineHint?: string;
}

export interface ResolvedTextCpSegment {
  type: TextCpSegmentType;
  content: Record<string, unknown>;
}

export interface ResolvedTextCpBlock {
  segments: ResolvedTextCpSegment[];
}

interface LegacyFlatTextCpBlock {
  id: string;
  order: number;
  type?: string;
  content?: unknown;
  segments?: TextCpSegment[];
}

function legacyTypeToSegmentType(type: string | undefined): TextCpSegmentType {
  if (type === "heading") return "heading";
  if (type === "bullet-list") return "bullet-list";
  if (type === "numbered-list") return "numbered-list";
  if (isLegacyMarkdownTextCpBlock(type ?? "")) return "paragraph";
  return "paragraph";
}

function legacyFlatBlockToMarkdown(block: LegacyFlatTextCpBlock): string {
  if (typeof block.content === "string") {
    return block.content;
  }

  if (block.segments?.length) {
    return segmentsToMarkdown(block.segments);
  }

  const legacyType = legacyTypeToSegmentType(block.type);
  const legacyContent = (block.content ?? {}) as {
    text?: string;
    level?: 1 | 2 | 3;
    items?: string[];
  };

  if (legacyType === "heading") {
    const level = legacyContent.level ?? 2;
    return `${"#".repeat(level)} ${legacyContent.text ?? ""}`.trim();
  }

  if (legacyType === "bullet-list") {
    return (legacyContent.items ?? []).map((item) => `- ${item}`).join("\n");
  }

  if (legacyType === "numbered-list") {
    return (legacyContent.items ?? []).map((item, index) => `${index + 1}. ${item}`).join("\n");
  }

  return legacyContent.text ?? "";
}

function legacyFlatBlockToStructureBlock(block: LegacyFlatTextCpBlock, order: number): TextCpStructureBlock {
  return {
    id: block.id,
    order,
    content: legacyFlatBlockToMarkdown(block),
  };
}

export function migrateLegacyTextCpBlocks(blocks: unknown[]): TextCpStructureBlock[] {
  return (blocks as LegacyFlatTextCpBlock[])
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((block, order) => legacyFlatBlockToStructureBlock(block, order));
}

export function createEmptyTextCpBlock(order: number): TextCpStructureBlock {
  return {
    id: generateId("tcp"),
    order,
    content: "",
  };
}

export function normalizeTextCpBlockOrders(blocks: TextCpStructureBlock[]): TextCpStructureBlock[] {
  const migrated = migrateLegacyTextCpBlocks(blocks as unknown[]);

  return migrated
    .sort((a, b) => a.order - b.order)
    .map((block, order) => ({
      ...block,
      order,
    }));
}

export function parseMarkdownToTextCpBlocks(markdown: string): TextCpStructureBlock[] {
  const content = markdown.trim();
  if (!content) {
    return [createEmptyTextCpBlock(0)];
  }

  return [
    {
      id: generateId("tcp"),
      order: 0,
      content,
    },
  ];
}

export const DEFAULT_TEXT_CP_BLOCKS: TextCpStructureBlock[] = parseMarkdownToTextCpBlocks(
  DEFAULT_TEXT_CP_BODY_TEMPLATE
);

export function resolveTextCpBlocksFromTemplate(template: {
  textCpBlocks?: TextCpStructureBlock[];
  textCpBodyTemplate?: string;
}): TextCpStructureBlock[] {
  if (template.textCpBlocks && template.textCpBlocks.length > 0) {
    return normalizeTextCpBlockOrders(template.textCpBlocks);
  }
  if (template.textCpBodyTemplate?.trim()) {
    return parseMarkdownToTextCpBlocks(template.textCpBodyTemplate);
  }
  return DEFAULT_TEXT_CP_BLOCKS;
}

export function applyTextCpPlaceholders(text: string, context: TextCpStructureContext): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const value = context[key as keyof TextCpStructureContext];
    return value?.trim() ? value.trim() : `{{${key}}}`;
  });
}

export function buildTextCpStructureContext(
  dealId: string | null,
  fallback: Pick<TextCpStructureContext, "clientName" | "projectName">
): TextCpStructureContext {
  if (!dealId) {
    return {
      clientName: fallback.clientName || "Клиент",
      projectName: fallback.projectName || "Проект",
      workFormat: "Design-first подход с прозрачными этапами",
      clientWants: "цифровой продукт под задачи бизнеса",
      mainFunctionality: "ключевой функционал проекта",
    };
  }

  const { useDealsStore } = require("@/stores/deals-store") as typeof import("@/stores/deals-store");
  const store = useDealsStore.getState();
  const deal = store.getDeal(dealId);
  const storedSummary = store.getDealSummary(dealId);
  const summary = storedSummary ?? require("@/lib/ai/simulator").analyzeDeal(dealId);

  return {
    clientName: deal?.clientName ?? fallback.clientName ?? "Клиент",
    projectName: deal?.projectName ?? fallback.projectName ?? "Проект",
    workFormat: summary.workFormat,
    clientWants: summary.clientWants,
    mainFunctionality: summary.mainFunctionality,
    budgetHint: summary.budgetHint,
    timelineHint: summary.timelineHint,
  };
}

function segmentsFromResolvedContent(content: string): ResolvedTextCpSegment[] {
  return parseMarkdownToTextCpSegments(content).map((segment) => ({
    type: segment.type,
    content: { ...segment.content },
  }));
}

export function resolveTextCpStructureBlocks(
  blocks: TextCpStructureBlock[],
  context: TextCpStructureContext
): ResolvedTextCpBlock[] {
  return normalizeTextCpBlockOrders(blocks).map((block) => ({
    segments: segmentsFromResolvedContent(applyTextCpPlaceholders(block.content, context)),
  }));
}

/** @deprecated flat segments kept for older saved proposals */
export function flattenResolvedTextCpBlocks(blocks: ResolvedTextCpBlock[]): ResolvedTextCpSegment[] {
  return blocks.flatMap((block) => block.segments);
}

export function generateTextCpFromPrompt(
  prompt: string,
  dealId: string | null,
  context: TextCpStructureContext
): string {
  const ctx = dealId ? buildTextCpStructureContext(dealId, context) : context;
  const intro = `Проект «${ctx.projectName}» для ${ctx.clientName} — ${ctx.clientWants ?? "запрос клиента"}.`;
  const body = ctx.mainFunctionality ? `\n\nКлючевой функционал: ${ctx.mainFunctionality}.` : "";
  const instruction = prompt.trim();

  if (!instruction) {
    return `${intro}${body}`.trim();
  }

  if (!dealId) {
    return `${intro}\n\n${instruction}`.trim();
  }

  return `${intro}${body}\n\n${instruction}`.trim();
}

export function resolveTextCpBlockContent(params: {
  mode: TextCpContentMode;
  blocks: TextCpStructureBlock[];
  generationPrompt: string;
  dealId: string | null;
  clientName: string;
  projectTitle: string;
}): Record<string, unknown> {
  const context = buildTextCpStructureContext(params.dealId, {
    clientName: params.clientName,
    projectName: params.projectTitle,
  });

  if (params.mode === "template") {
    if (params.blocks.length === 0) {
      return {
        textBlocks: [
          {
            segments: [
              {
                type: "paragraph",
                content: { text: "Добавьте блоки в разделе «Текстовое наполнение»" },
              },
            ],
          },
        ],
      };
    }

    return { textBlocks: resolveTextCpStructureBlocks(params.blocks, context) };
  }

  const prompt = params.generationPrompt.trim() || DEFAULT_TEXT_CP_GENERATION_PROMPT;
  return {
    text: generateTextCpFromPrompt(prompt, params.dealId, context),
  };
}

export { parseMarkdownToTextCpSegments } from "@/lib/proposals/text-cp-markdown";
