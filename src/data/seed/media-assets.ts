import type { LibraryMediaAsset } from "@/types";
import { INCLUDED_CARD_MEDIA_IDS, INCLUDED_ICON_SRC } from "@/lib/proposals/included-icons";
import type { IncludedCardIcon } from "@/types";

const SEED_CREATED_AT = "2025-06-01T10:00:00.000Z";

const INCLUDED_ICON_LABELS: Record<IncludedCardIcon, string> = {
  code: "Код",
  chart: "Отчёт",
  document: "Документ",
  shield: "Гарантия",
};

export const seedMediaAssets: LibraryMediaAsset[] = (
  Object.entries(INCLUDED_CARD_MEDIA_IDS) as Array<[IncludedCardIcon, string]>
).map(([icon, id]) => ({
  id,
  name: INCLUDED_ICON_LABELS[icon],
  src: INCLUDED_ICON_SRC[icon],
  createdAt: SEED_CREATED_AT,
}));
