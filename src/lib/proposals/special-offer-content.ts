import { formatPluralCount } from "@/lib/format";
import { enrichIncludedCardsWithMedia } from "@/lib/library/media-assets";
import { generateId } from "@/lib/store-utils";
import type { ContentCard, IncludedCard, IncludedCardIcon, LibraryMediaAsset } from "@/types";
import { INCLUDED_CARD_ICON_OPTIONS } from "@/lib/proposals/included-content";

export const DEFAULT_OFFER_DEADLINE_DAYS = 14;

export const DEFAULT_SPECIAL_OFFER_INTRO =
  "При подписании коммерческого предложения в течение 14 дней вы получаете:";

const ICON_CYCLE: IncludedCardIcon[] = ["shield", "document", "chart", "code"];

export const DEFAULT_SPECIAL_OFFER_CARDS: IncludedCard[] = [
  {
    id: "gift-default-1",
    icon: "shield",
    title: "Дополнительный месяц гарантии",
    description:
      "Продлеваем гарантийную поддержку на 1 месяц сверх базового пакета — без дополнительной оплаты.",
  },
  {
    id: "gift-default-2",
    icon: "document",
    title: "Логотип и гайдбук в подарок",
    description:
      "Разработка логотипа и бренд-гайдбука для вашего продукта — в подарок при быстром решении.",
  },
  {
    id: "gift-default-3",
    icon: "chart",
    title: "Просчёт юнит-экономики проекта",
    description:
      "Модель юнит-экономики с ключевыми метриками, сценариями окупаемости и рекомендациями по монетизации.",
  },
];

export interface SpecialOfferContent {
  offerDeadlineDays: number;
  introText: string;
  cards: IncludedCard[];
  selectedGiftId?: string;
}

export function resolveSelectedSpecialOfferGift(
  cards: IncludedCard[],
  selectedGiftId?: string | null
): IncludedCard | null {
  if (cards.length === 0) return null;

  if (selectedGiftId) {
    const match = cards.find((card) => card.id === selectedGiftId);
    if (match) return match;
  }

  return cards[0] ?? null;
}

export function formatDefaultSpecialOfferIntro(deadlineDays: number): string {
  const daysLabel = formatPluralCount(deadlineDays, "день", "дня", "дней");
  return `При подписании коммерческого предложения в течение ${daysLabel} вы получаете:`;
}

export function resolveSpecialOfferIntro(
  deadlineDays: number,
  introText?: string | null
): string {
  const trimmed = typeof introText === "string" ? introText.trim() : "";
  return trimmed || formatDefaultSpecialOfferIntro(deadlineDays);
}

export interface SpecialOfferCountdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

export function resolveSpecialOfferEndsAt(
  startsAt: string | undefined,
  deadlineDays: number,
  fallbackStartsAt?: string
): Date {
  const rawStart = startsAt ?? fallbackStartsAt;
  const start = rawStart ? new Date(rawStart) : new Date();
  const end = new Date(start);

  if (Number.isNaN(end.getTime())) {
    const now = new Date();
    now.setDate(now.getDate() + deadlineDays);
    now.setHours(23, 59, 59, 999);
    return now;
  }

  end.setDate(end.getDate() + deadlineDays);
  end.setHours(23, 59, 59, 999);
  return end;
}

export function getSpecialOfferCountdown(endsAt: Date, now = new Date()): SpecialOfferCountdown {
  const totalMs = endsAt.getTime() - now.getTime();

  if (totalMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }

  const totalSeconds = Math.floor(totalMs / 1000);

  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    expired: false,
  };
}

function normalizeDeadlineDays(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_OFFER_DEADLINE_DAYS;
  }
  return Math.round(parsed);
}

function normalizeCard(raw: unknown, index: number): IncludedCard | null {
  if (!raw || typeof raw !== "object") return null;

  const card = raw as Partial<IncludedCard>;
  const title = typeof card.title === "string" ? card.title.trim() : "";
  const description = typeof card.description === "string" ? card.description : "";
  const icon = INCLUDED_CARD_ICON_OPTIONS.some((option) => option.value === card.icon)
    ? (card.icon as IncludedCardIcon)
    : ICON_CYCLE[index % ICON_CYCLE.length] ?? "shield";

  if (!title && !description) return null;

  const mediaId = typeof card.mediaId === "string" && card.mediaId ? card.mediaId : undefined;
  const mediaSrc = typeof card.mediaSrc === "string" && card.mediaSrc ? card.mediaSrc : undefined;

  return {
    id: typeof card.id === "string" && card.id ? card.id : generateId("gift"),
    icon,
    title,
    description,
    ...(mediaId ? { mediaId } : {}),
    ...(mediaSrc ? { mediaSrc } : {}),
  };
}

export function resolveSpecialOfferContent(
  content?: Record<string, unknown> | null
): SpecialOfferContent {
  const offerDeadlineDays = normalizeDeadlineDays(content?.offerDeadlineDays);
  const introText =
    typeof content?.introText === "string" ? content.introText : DEFAULT_SPECIAL_OFFER_INTRO;

  const cardsRaw = content?.cards;
  const selectedGiftId =
    typeof content?.selectedGiftId === "string" && content.selectedGiftId.trim()
      ? content.selectedGiftId.trim()
      : undefined;

  if (Array.isArray(cardsRaw) && cardsRaw.length > 0) {
    const cards = cardsRaw
      .map((card, index) => normalizeCard(card, index))
      .filter((card): card is IncludedCard => card !== null);

    if (cards.length > 0) {
      return {
        offerDeadlineDays,
        introText,
        cards,
        selectedGiftId: resolveSelectedSpecialOfferGift(cards, selectedGiftId)?.id,
      };
    }
  }

  const fallbackCards = DEFAULT_SPECIAL_OFFER_CARDS.map((card) => ({ ...card, id: generateId("gift") }));

  return {
    offerDeadlineDays,
    introText,
    cards: fallbackCards,
    selectedGiftId: fallbackCards[0]?.id,
  };
}

export function getDefaultSpecialOfferBlockContent(): Record<string, unknown> {
  const cards = DEFAULT_SPECIAL_OFFER_CARDS.map((card) => ({ ...card, id: generateId("gift") }));

  return {
    offerDeadlineDays: DEFAULT_OFFER_DEADLINE_DAYS,
    introText: DEFAULT_SPECIAL_OFFER_INTRO,
    cards,
    selectedGiftId: cards[0]?.id,
  };
}

export function buildSpecialOfferContentFromLibrary(
  libraryCards: ContentCard[],
  mediaAssets: LibraryMediaAsset[] = [],
  settings?: Record<string, unknown> | null
): Record<string, unknown> {
  const { offerDeadlineDays, introText } = resolveSpecialOfferContent(settings);
  const giftCards = libraryCards
    .filter((card) => card.type === "special-offer")
    .map((card, index) => normalizeCard({ id: card.id, ...card.payload }, index))
    .filter((card): card is IncludedCard => card !== null);

  const cards =
    giftCards.length > 0
      ? enrichIncludedCardsWithMedia(giftCards, mediaAssets)
      : resolveSpecialOfferContent(null).cards;

  const selectedGiftId =
    typeof settings?.selectedGiftId === "string" &&
    cards.some((card) => card.id === settings.selectedGiftId)
      ? settings.selectedGiftId
      : cards[0]?.id;

  return { offerDeadlineDays, introText, cards, selectedGiftId };
}
