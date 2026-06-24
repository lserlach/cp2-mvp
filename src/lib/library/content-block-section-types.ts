import type { BlockType } from "@/types";
import { BLOCK_TYPE_LABELS, DEFAULT_SECTIONS } from "@/types";

/** Section types editable as library content block variants */
export const LIBRARY_CONTENT_BLOCK_SECTION_TYPES: BlockType[] = [
  "text",
  "why-us",
  "awards",
  "articles",
  "included",
  "special-offer",
  "contacts",
];

export function getContentBlockSectionTitle(type: BlockType): string {
  return DEFAULT_SECTIONS.find((section) => section.type === type)?.title ?? BLOCK_TYPE_LABELS[type] ?? type;
}
