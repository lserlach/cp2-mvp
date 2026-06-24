import type { TextCpStructureBlock } from "@/types";
import { generateId } from "@/lib/store-utils";
import {
  createEmptyTextCpBlock,
  normalizeTextCpBlockOrders,
  parseMarkdownToTextCpBlocks,
} from "@/lib/proposals/text-cp-structure";

export function resolveTextVariantBlocks(content?: Record<string, unknown> | null): TextCpStructureBlock[] {
  const blocksRaw = content?.blocks;
  if (Array.isArray(blocksRaw) && blocksRaw.length > 0) {
    return normalizeTextCpBlockOrders(blocksRaw as TextCpStructureBlock[]);
  }

  const legacyText = content?.text;
  if (typeof legacyText === "string" && legacyText.trim()) {
    return parseMarkdownToTextCpBlocks(legacyText);
  }

  return [createEmptyTextCpBlock(0)];
}

export function buildTextVariantContent(blocks: TextCpStructureBlock[]): Record<string, unknown> {
  return {
    blocks: normalizeTextCpBlockOrders(blocks),
  };
}

export function createEmptyTextVariantContent(): Record<string, unknown> {
  return buildTextVariantContent([createEmptyTextCpBlock(0)]);
}

export function getTextVariantBlockCount(content?: Record<string, unknown> | null): number {
  return resolveTextVariantBlocks(content).length;
}

export function formatTextBlocksCount(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} текст. блок`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${count} текст. блока`;
  return `${count} текст. блоков`;
}

export function createTextVariantContentFromMarkdown(content: string, blockId: string): Record<string, unknown> {
  const blocks = parseMarkdownToTextCpBlocks(content);
  return buildTextVariantContent([
    {
      ...blocks[0],
      id: blockId,
      order: 0,
    },
  ]);
}

/** Copy library text variant into wizard/editor state with fresh block ids */
export function cloneTextCpBlocksFromVariantContent(
  content?: Record<string, unknown> | null
): TextCpStructureBlock[] {
  return normalizeTextCpBlockOrders(
    resolveTextVariantBlocks(content).map((block, order) => ({
      ...block,
      id: generateId("tcp"),
      order,
    }))
  );
}
