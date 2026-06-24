import type { BlockType, ContentBlock } from "@/types";
import { LIBRARY_CONTENT_BLOCK_SECTION_TYPES } from "@/lib/library/content-block-section-types";
import { getContentBlockSectionTitle } from "@/lib/library/content-block-section-types";

export interface ContentBlockSection {
  type: BlockType;
  title: string;
  variants: ContentBlock[];
}
import { createEmptyContentCombo } from "@/lib/library/content-combo";
import { createEmptyTextVariantContent } from "@/lib/library/content-text-variant";
import { getDefaultAwardsBlockContent } from "@/lib/proposals/awards-content";
import { getDefaultIncludedBlockContent } from "@/lib/proposals/included-content";
import { getDefaultWhyUsBlockContent } from "@/lib/proposals/why-us-content";
import { getDefaultContactsBlockContent } from "@/lib/proposals/contacts-content";
import { getDefaultSpecialOfferBlockContent } from "@/lib/proposals/special-offer-content";

export { getContentBlockSectionTitle } from "@/lib/library/content-block-section-types";

export function groupContentBlocksBySection(blocks: ContentBlock[]): ContentBlockSection[] {
  return LIBRARY_CONTENT_BLOCK_SECTION_TYPES.map((type) => ({
    type,
    title: getContentBlockSectionTitle(type),
    variants: blocks.filter((block) => block.type === type),
  }));
}

export function getDefaultContentForBlockType(type: BlockType): Record<string, unknown> {
  switch (type) {
    case "why-us":
      return getDefaultWhyUsBlockContent();
    case "included":
      return getDefaultIncludedBlockContent();
    case "special-offer":
      return getDefaultSpecialOfferBlockContent();
    case "awards":
      return getDefaultAwardsBlockContent();
    case "text":
      return createEmptyTextVariantContent();
    case "benefits":
      return { items: [""] };
    case "guarantees":
      return { period: "", text: "" };
    case "contacts":
      return getDefaultContactsBlockContent();
    case "articles":
      return { articles: [{ title: "", url: "", description: "" }] };
    default:
      return { text: "" };
  }
}

export function createEmptyContentBlockVariant(type: BlockType): Omit<ContentBlock, "id"> {
  return createEmptyContentCombo(type);
}
