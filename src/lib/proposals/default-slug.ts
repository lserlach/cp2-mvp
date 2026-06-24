import { slugify } from "@/lib/format";

export const DEFAULT_SLUG_PREFIX = "project";
const SLUG_SUFFIX_PAD = 2;

export function normalizeSlugPrefix(value: string): string {
  const normalized = slugify(value);
  if (!normalized) return DEFAULT_SLUG_PREFIX;

  const withSuffix = normalized.match(/^([a-z]+(?:-[a-z]+)*)-\d+$/);
  if (withSuffix) return withSuffix[1];

  const legacySuffix = normalized.match(/^([a-z]+(?:-[a-z]+)*)\d+$/);
  if (legacySuffix) return legacySuffix[1];

  return normalized.replace(/-\d+$/, "") || DEFAULT_SLUG_PREFIX;
}

export function formatDefaultSlug(prefix: string, index: number): string {
  const normalizedPrefix = normalizeSlugPrefix(prefix);
  return `${normalizedPrefix}-${String(index).padStart(SLUG_SUFFIX_PAD, "0")}`;
}

export function generateUniqueDefaultSlug(
  existingSlugs: string[],
  prefix: string = DEFAULT_SLUG_PREFIX
): string {
  const normalizedPrefix = normalizeSlugPrefix(prefix);
  const taken = new Set(existingSlugs.map((slug) => slug.toLowerCase()));

  for (let index = 0; index < 10_000; index += 1) {
    const candidate = formatDefaultSlug(normalizedPrefix, index);
    if (!taken.has(candidate.toLowerCase())) {
      return candidate;
    }
  }

  return `${normalizedPrefix}-${Date.now()}`;
}

export function getDefaultSlugExample(prefix: string, existingSlugs: string[]): string {
  return generateUniqueDefaultSlug(existingSlugs, prefix);
}
