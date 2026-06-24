import { generateId } from "@/lib/store-utils";
import type { IncludedCard, IncludedCardIcon } from "@/types";
import { INCLUDED_CARD_ICON_OPTIONS } from "@/lib/proposals/included-content";

const ICON_CYCLE: IncludedCardIcon[] = ["chart", "code", "document", "shield"];

export const DEFAULT_WHY_US_CARDS: IncludedCard[] = [
  {
    id: "why-default-1",
    icon: "chart",
    title: "15+ мобильных продуктов",
    description: "в e-commerce и food-tech",
  },
  {
    id: "why-default-2",
    icon: "code",
    title: "Design-first",
    description: "сначала UX, потом код — без переделок",
  },
  {
    id: "why-default-3",
    icon: "document",
    title: "Фиксированная стоимость этапов",
    description: "прозрачная отчётность",
  },
  {
    id: "why-default-4",
    icon: "shield",
    title: "Собственная команда",
    description: "без субподряда на ключевые роли",
  },
];

function splitLegacyWhyUsItem(item: string): { title: string; description: string } {
  const colonMatch = item.match(/^([^:]+):\s*(.+)$/);
  if (colonMatch) {
    return { title: colonMatch[1].trim(), description: colonMatch[2].trim() };
  }

  const dashMatch = item.match(/^(.+?)\s+—\s+(.+)$/);
  if (dashMatch) {
    return { title: dashMatch[1].trim(), description: dashMatch[2].trim() };
  }

  return { title: item.trim(), description: "" };
}

function migrateLegacyItems(items: string[]): IncludedCard[] {
  return items.map((item, index) => {
    const { title, description } = splitLegacyWhyUsItem(item);
    return {
      id: generateId("why"),
      icon: ICON_CYCLE[index % ICON_CYCLE.length] ?? "chart",
      title,
      description,
    };
  });
}

function normalizeCard(raw: unknown, index: number): IncludedCard | null {
  if (!raw || typeof raw !== "object") return null;

  const card = raw as Partial<IncludedCard>;
  const title = typeof card.title === "string" ? card.title.trim() : "";
  const description = typeof card.description === "string" ? card.description : "";
  const icon = INCLUDED_CARD_ICON_OPTIONS.some((option) => option.value === card.icon)
    ? (card.icon as IncludedCardIcon)
    : ICON_CYCLE[index % ICON_CYCLE.length] ?? "chart";

  if (!title && !description) return null;

  const mediaId = typeof card.mediaId === "string" && card.mediaId ? card.mediaId : undefined;
  const mediaSrc = typeof card.mediaSrc === "string" && card.mediaSrc ? card.mediaSrc : undefined;

  return {
    id: typeof card.id === "string" && card.id ? card.id : generateId("why"),
    icon,
    title,
    description,
    ...(mediaId ? { mediaId } : {}),
    ...(mediaSrc ? { mediaSrc } : {}),
  };
}

export function resolveWhyUsContent(content?: Record<string, unknown> | null): { cards: IncludedCard[] } {
  const cardsRaw = content?.cards;

  if (Array.isArray(cardsRaw) && cardsRaw.length > 0) {
    const cards = cardsRaw
      .map((card, index) => normalizeCard(card, index))
      .filter((card): card is IncludedCard => card !== null);

    if (cards.length > 0) {
      return { cards };
    }
  }

  const legacyItems = content?.items;
  if (Array.isArray(legacyItems) && legacyItems.length > 0) {
    const items = legacyItems.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
    if (items.length > 0) {
      return { cards: migrateLegacyItems(items) };
    }
  }

  return { cards: DEFAULT_WHY_US_CARDS.map((card) => ({ ...card, id: generateId("why") })) };
}

export function getDefaultWhyUsBlockContent(): { cards: IncludedCard[] } {
  return {
    cards: DEFAULT_WHY_US_CARDS.map((card) => ({ ...card, id: generateId("why") })),
  };
}
