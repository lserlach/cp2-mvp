import type { BlockType } from "@/types";
import {
  getContentBlockSectionTitle,
  LIBRARY_CONTENT_BLOCK_SECTION_TYPES,
} from "@/lib/library/content-block-section-types";

export const CONTENT_BLOCK_LIBRARY_PREFIX = "/library/blocks";

export function getContentBlockSectionPath(type: BlockType): string {
  return `${CONTENT_BLOCK_LIBRARY_PREFIX}/${type}`;
}

export function isContentBlockSectionType(value: string): value is BlockType {
  return (LIBRARY_CONTENT_BLOCK_SECTION_TYPES as readonly string[]).includes(value);
}

export function parseContentBlockSectionType(slug: string): BlockType | null {
  return isContentBlockSectionType(slug) ? slug : null;
}

export function isContentBlockLibraryPath(pathname: string): boolean {
  return pathname.startsWith(`${CONTENT_BLOCK_LIBRARY_PREFIX}/`);
}

export const CONTENT_BLOCK_NAV_ITEMS = LIBRARY_CONTENT_BLOCK_SECTION_TYPES.map((type) => ({
  type,
  href: getContentBlockSectionPath(type),
  label: getContentBlockSectionTitle(type),
}));

export { getContentBlockSectionTitle, LIBRARY_CONTENT_BLOCK_SECTION_TYPES };
