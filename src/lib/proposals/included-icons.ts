import type { IncludedCardIcon } from "@/types";

export const INCLUDED_ICON_SRC: Record<IncludedCardIcon, string> = {
  code: "/icons/code.svg",
  chart: "/icons/chart.svg",
  document: "/icons/document.svg",
  shield: "/icons/shield.svg",
};

export const INCLUDED_CARD_MEDIA_IDS: Record<IncludedCardIcon, string> = {
  code: "media-icon-code",
  chart: "media-icon-chart",
  document: "media-icon-document",
  shield: "media-icon-shield",
};

export function resolveIncludedCardIconSrc(
  icon: IncludedCardIcon,
  mediaSrc?: string | null
): string {
  const trimmed = typeof mediaSrc === "string" ? mediaSrc.trim() : "";
  return trimmed || INCLUDED_ICON_SRC[icon];
}
