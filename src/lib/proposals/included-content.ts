import { generateId } from "@/lib/store-utils";
import type { IncludedCard, IncludedCardIcon } from "@/types";

export const INCLUDED_CARD_ICON_OPTIONS: Array<{ value: IncludedCardIcon; label: string }> = [
  { value: "code", label: "Код" },
  { value: "chart", label: "Отчёт" },
  { value: "document", label: "Документ" },
  { value: "shield", label: "Гарантия" },
];

const ICON_CYCLE: IncludedCardIcon[] = ["code", "chart", "document", "shield"];

export const DEFAULT_INCLUDED_CARDS: IncludedCard[] = [
  {
    id: "inc-default-1",
    icon: "code",
    title: "Тестирование кода",
    description:
      "Мы проводим ручное и автоматизированное тестирование на каждом этапе разработки, чтобы исключить критические ошибки до релиза.",
  },
  {
    id: "inc-default-2",
    icon: "chart",
    title: "Отчёт о проделанной работе",
    description:
      "Еженедельные отчёты с описанием выполненных задач, статусом этапов и планом на следующую неделю — вы всегда в курсе прогресса.",
  },
  {
    id: "inc-default-3",
    icon: "document",
    title: "Документация кода",
    description:
      "Полная техническая документация, README и комментарии в коде — чтобы ваша команда могла поддерживать продукт самостоятельно.",
  },
  {
    id: "inc-default-4",
    icon: "shield",
    title: "Гарантия на разработку",
    description:
      "3 месяца бесплатной поддержки после сдачи проекта: исправление багов, консультации и мелкие доработки в рамках ТЗ.",
  },
];

export function createEmptyIncludedCard(icon: IncludedCardIcon = "code"): IncludedCard {
  return {
    id: generateId("inc"),
    icon,
    title: "",
    description: "",
  };
}

function migrateLegacyItems(items: string[]): IncludedCard[] {
  return items.map((title, index) => ({
    id: generateId("inc"),
    icon: ICON_CYCLE[index % ICON_CYCLE.length] ?? "code",
    title,
    description: "",
  }));
}

function normalizeCard(raw: unknown, index: number): IncludedCard | null {
  if (!raw || typeof raw !== "object") return null;

  const card = raw as Partial<IncludedCard>;
  const title = typeof card.title === "string" ? card.title.trim() : "";
  const description = typeof card.description === "string" ? card.description : "";
  const icon = INCLUDED_CARD_ICON_OPTIONS.some((option) => option.value === card.icon)
    ? (card.icon as IncludedCardIcon)
    : ICON_CYCLE[index % ICON_CYCLE.length] ?? "code";

  if (!title && !description) return null;

  const mediaId = typeof card.mediaId === "string" && card.mediaId ? card.mediaId : undefined;
  const mediaSrc = typeof card.mediaSrc === "string" && card.mediaSrc ? card.mediaSrc : undefined;

  return {
    id: typeof card.id === "string" && card.id ? card.id : generateId("inc"),
    icon,
    title,
    description,
    ...(mediaId ? { mediaId } : {}),
    ...(mediaSrc ? { mediaSrc } : {}),
  };
}

export function resolveIncludedContent(content?: Record<string, unknown> | null): { cards: IncludedCard[] } {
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

  return { cards: DEFAULT_INCLUDED_CARDS.map((card) => ({ ...card, id: generateId("inc") })) };
}

export function getDefaultIncludedBlockContent(): { cards: IncludedCard[] } {
  return {
    cards: DEFAULT_INCLUDED_CARDS.map((card) => ({ ...card, id: generateId("inc") })),
  };
}
