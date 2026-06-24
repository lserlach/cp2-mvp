import type { IncludedCard, LibraryMediaAsset } from "@/types";

export function getMediaAssetSrc(
  mediaId: string | undefined,
  mediaAssets: LibraryMediaAsset[]
): string | undefined {
  if (!mediaId) return undefined;
  return mediaAssets.find((asset) => asset.id === mediaId)?.src;
}

export function mergeMediaAssetsWithSeed(
  existing: LibraryMediaAsset[],
  seed: LibraryMediaAsset[]
): LibraryMediaAsset[] {
  const byId = new Map(existing.map((asset) => [asset.id, asset]));

  for (const asset of seed) {
    if (!byId.has(asset.id)) {
      byId.set(asset.id, asset);
    }
  }

  return Array.from(byId.values());
}

export function enrichIncludedCardsWithMedia(
  cards: IncludedCard[],
  mediaAssets: LibraryMediaAsset[]
): IncludedCard[] {
  return cards.map((card) => {
    const resolvedSrc = card.mediaSrc ?? getMediaAssetSrc(card.mediaId, mediaAssets);
    if (!resolvedSrc) return card;
    return { ...card, mediaSrc: resolvedSrc };
  });
}

export function getMediaAssetDisplayName(asset: LibraryMediaAsset): string {
  return asset.name.trim() || "Без названия";
}

export function filterMediaAssetsByQuery(
  mediaAssets: LibraryMediaAsset[],
  query: string
): LibraryMediaAsset[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return mediaAssets;

  return mediaAssets.filter((asset) =>
    getMediaAssetDisplayName(asset).toLowerCase().includes(normalized)
  );
}
