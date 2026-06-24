import { generateId } from "@/lib/store-utils";
import type { AwardCard, AwardCardIcon } from "@/types";

export const AWARD_CARD_ICON_OPTIONS: Array<{ value: AwardCardIcon; label: string }> = [
  { value: "lightning", label: "Молния" },
  { value: "rank", label: "Рейтинг" },
];

export const DEFAULT_AWARDS_SUBTITLE =
  "Признание профессионального сообщества и независимых рейтингов";

const ICON_CYCLE: AwardCardIcon[] = ["lightning", "rank"];

export const DEFAULT_AWARD_CARDS: AwardCard[] = [
  {
    id: "award-default-1",
    icon: "lightning",
    title: "Фриланс-команда года",
    description: "1 место в премии «Золотое копьё»",
    year: 2024,
  },
  {
    id: "award-default-2",
    icon: "lightning",
    title: "1 место",
    description: "в премии «Золотое копьё»\nв номинации «Образование»",
    year: 2023,
  },
  {
    id: "award-default-3",
    icon: "rank",
    title: "ТОП-1",
    description: "В рейтинге веб-разработчиков\nfreelance.ru",
  },
  {
    id: "award-default-4",
    icon: "rank",
    title: "ТОП-1",
    description: "В общем рейтинге\nfreelance.ru",
  },
];

export function createEmptyAwardCard(icon: AwardCardIcon = "lightning"): AwardCard {
  return {
    id: generateId("award"),
    icon,
    title: "",
    description: "",
  };
}

function splitLegacyAwardItem(item: string): { title: string; description: string } {
  const parts = item.split(" — ");
  if (parts.length >= 2) {
    return {
      title: parts[0]?.trim() ?? item,
      description: parts.slice(1).join(" — ").trim(),
    };
  }

  return { title: item.trim(), description: "" };
}

function migrateLegacyItems(items: string[]): AwardCard[] {
  return items.map((item, index) => {
    const { title, description } = splitLegacyAwardItem(item);
    return {
      id: generateId("award"),
      icon: ICON_CYCLE[index % ICON_CYCLE.length] ?? "lightning",
      title,
      description,
    };
  });
}

function normalizeCard(raw: unknown, index: number): AwardCard | null {
  if (!raw || typeof raw !== "object") return null;

  const card = raw as Partial<AwardCard>;
  const title = typeof card.title === "string" ? card.title.trim() : "";
  const description = typeof card.description === "string" ? card.description : "";
  const icon = AWARD_CARD_ICON_OPTIONS.some((option) => option.value === card.icon)
    ? (card.icon as AwardCardIcon)
    : ICON_CYCLE[index % ICON_CYCLE.length] ?? "lightning";

  if (!title && !description) return null;

  const yearRaw = card.year;
  const year =
    typeof yearRaw === "number" && Number.isFinite(yearRaw) && yearRaw > 0
      ? Math.round(yearRaw)
      : undefined;

  return {
    id: typeof card.id === "string" && card.id ? card.id : generateId("award"),
    icon,
    title,
    description,
    ...(year ? { year } : {}),
  };
}

export function resolveAwardsSubtitle(content?: Record<string, unknown> | null): string {
  const subtitle = typeof content?.subtitle === "string" ? content.subtitle.trim() : "";
  return subtitle || DEFAULT_AWARDS_SUBTITLE;
}

export function resolveAwardsContent(
  content?: Record<string, unknown> | null
): { cards: AwardCard[]; subtitle: string } {
  const subtitle = resolveAwardsSubtitle(content);
  const cardsRaw = content?.cards;

  if (Array.isArray(cardsRaw) && cardsRaw.length > 0) {
    const cards = cardsRaw
      .map((card, index) => normalizeCard(card, index))
      .filter((card): card is AwardCard => card !== null);

    if (cards.length > 0) {
      return { cards, subtitle };
    }
  }

  const legacyItems = content?.items;
  if (Array.isArray(legacyItems) && legacyItems.length > 0) {
    const items = legacyItems.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
    if (items.length > 0) {
      return { cards: migrateLegacyItems(items), subtitle };
    }
  }

  return {
    cards: DEFAULT_AWARD_CARDS.map((card) => ({ ...card, id: generateId("award") })),
    subtitle,
  };
}

export function getDefaultAwardsBlockContent(): { cards: AwardCard[]; subtitle: string } {
  return {
    cards: DEFAULT_AWARD_CARDS.map((card) => ({ ...card, id: generateId("award") })),
    subtitle: DEFAULT_AWARDS_SUBTITLE,
  };
}
