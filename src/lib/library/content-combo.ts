import type { BlockType, ContentBlock, ContentCard, ContactCard, IncludedCard, LibraryMediaAsset } from "@/types";
import { enrichIncludedCardsWithMedia } from "@/lib/library/media-assets";
import { resolveTextVariantBlocks, formatTextBlocksCount, createEmptyTextVariantContent } from "@/lib/library/content-text-variant";
import { getDefaultContactsBlockContent } from "@/lib/proposals/contacts-content";
import { buildSpecialOfferContentFromLibrary } from "@/lib/proposals/special-offer-content";

export const CARD_COMBO_BLOCK_TYPES: BlockType[] = [
  "why-us",
  "included",
  "awards",
  "articles",
  "contacts",
];

/** Library block types with editable cards but without combo assembly */
export const CARDS_ONLY_LIBRARY_BLOCK_TYPES: BlockType[] = ["special-offer"];

export function isCardComboBlockType(type: BlockType): boolean {
  return CARD_COMBO_BLOCK_TYPES.includes(type);
}

export function isCardsOnlyLibraryBlockType(type: BlockType): boolean {
  return CARDS_ONLY_LIBRARY_BLOCK_TYPES.includes(type);
}

export function isCardLibraryBlockType(type: BlockType): boolean {
  return isCardComboBlockType(type) || isCardsOnlyLibraryBlockType(type);
}

export function getContentCardsForType(cards: ContentCard[], type: BlockType): ContentCard[] {
  return cards.filter((card) => card.type === type);
}

export function getCombosUsingCard(cardId: string, combos: ContentBlock[]): ContentBlock[] {
  return combos.filter((combo) => combo.cardIds?.includes(cardId));
}

export function resolveContentBlockPayload(
  block: ContentBlock,
  libraryCards: ContentCard[],
  mediaAssets: LibraryMediaAsset[] = []
): Record<string, unknown> {
  if (block.type === "special-offer") {
    return buildSpecialOfferContentFromLibrary(libraryCards, mediaAssets, block.defaultContent);
  }

  if (block.cardIds && block.cardIds.length > 0) {
    const resolvedCards = block.cardIds
      .map((id) => libraryCards.find((card) => card.id === id))
      .filter((card): card is ContentCard => !!card);

    switch (block.type) {
      case "why-us":
      case "included":
      case "awards": {
        const cards = resolvedCards.map((card) => ({ id: card.id, ...card.payload }));
        if (block.type === "why-us" || block.type === "included") {
          return {
            cards: enrichIncludedCardsWithMedia(cards as IncludedCard[], mediaAssets),
          };
        }
        return { cards };
      }
      case "articles":
        return {
          articles: resolvedCards.map((card) => ({ ...card.payload })),
        };
      case "contacts":
        return {
          contacts: resolvedCards.map((card) => ({ id: card.id, ...card.payload })) as ContactCard[],
        };
      default:
        break;
    }
  }

  return block.defaultContent;
}

export function getComboCardCount(block: ContentBlock, libraryCards: ContentCard[]): number {
  if (block.cardIds && block.cardIds.length > 0) {
    return block.cardIds.length;
  }

  const content = resolveContentBlockPayload(block, libraryCards);
  if (Array.isArray(content.cards)) return content.cards.length;
  if (Array.isArray(content.articles)) return content.articles.length;
  if (Array.isArray(content.contacts)) return content.contacts.length;
  return 0;
}

export function getVariantBadgeLabel(block: ContentBlock, contentCards: ContentCard[]): string | null {
  if (block.type === "text") {
    return formatTextBlocksCount(getTextVariantBlockCount(block.defaultContent));
  }

  if (isCardComboBlockType(block.type)) {
    return formatItemsCount(getComboCardCount(block, contentCards));
  }

  return null;
}

function formatItemsCount(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} карточка`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${count} карточки`;
  return `${count} карточек`;
}

export function getLibraryVariantLabels(type: BlockType) {
  if (isCardsOnlyLibraryBlockType(type)) {
    return {
      entity: "настройки",
      add: "Добавить настройки",
      createTitle: "Создание настроек",
      editTitle: "Редактирование настроек",
      nameLabel: "Название",
      emptyMessage: (sectionTitle: string) =>
        `Нет настроек. Добавьте настройки для раздела «${sectionTitle}».`,
      deleteDescription: "Настройки будут удалены из библиотеки без возможности восстановления.",
      savedCreate: "Настройки добавлены",
      savedUpdate: "Настройки обновлены",
      savedDelete: "Настройки удалены",
      sectionHint: "Условия спец. предложения — карточки подарков редактируются отдельно",
      listHint: "Условия спец. предложения для публичного КП",
    };
  }

  if (isCardComboBlockType(type)) {
    return {
      entity: "комбо",
      add: "Добавить комбо",
      createTitle: "Создание комбо",
      editTitle: "Редактирование комбо",
      nameLabel: "Название комбо",
      emptyMessage: (sectionTitle: string) =>
        `Нет комбо. Добавьте первое комбо для раздела «${sectionTitle}».`,
      deleteDescription: "Комбо будет удалено из библиотеки без возможности восстановления.",
      savedCreate: "Комбо добавлено",
      savedUpdate: "Комбо обновлено",
      savedDelete: "Комбо удалено",
      sectionHint: "Шаблоны из нескольких карточек — их выбирают в мастере КП",
      listHint: "Готовые шаблоны контента для этого раздела",
    };
  }

  return {
    entity: "вариант",
    add: "Добавить вариант",
    createTitle: "Создание варианта",
    editTitle: "Редактирование варианта",
    nameLabel: "Название варианта",
    emptyMessage: (sectionTitle: string) =>
      `Нет вариантов. Добавьте первый вариант для раздела «${sectionTitle}».`,
    deleteDescription: "Вариант будет удалён из библиотеки без возможности восстановления.",
    savedCreate: "Вариант добавлен",
    savedUpdate: "Вариант обновлён",
    savedDelete: "Вариант удалён",
    sectionHint:
      type === "text"
        ? "Текстовые блоки как при создании КП — можно добавить один или несколько"
        : "Готовые шаблоны контента для этого раздела",
    listHint:
      type === "text"
        ? "Варианты текстового описания с одним или несколькими блоками"
        : "Готовые шаблоны контента для этого раздела",
  };
}

function getTextVariantBlockCount(content?: Record<string, unknown>): number {
  return resolveTextVariantBlocks(content).length;
}

export function getContentCardDisplayTitle(card: ContentCard): string {
  if (card.type === "contacts") {
    const channel = typeof card.payload.channel === "string" ? card.payload.channel.trim() : "";
    return channel || card.name || "Без названия";
  }

  const payloadTitle = typeof card.payload.title === "string" ? card.payload.title.trim() : "";
  return payloadTitle || card.name || "Без названия";
}

export function getContentCardDisplayDescription(card: ContentCard): string {
  if (card.type === "contacts") {
    const value = typeof card.payload.value === "string" ? card.payload.value.trim() : "";
    return value || "—";
  }

  const payloadDescription =
    typeof card.payload.description === "string" ? card.payload.description.trim() : "";
  return payloadDescription || card.description || "—";
}

export function createEmptyContentCard(type: BlockType): Omit<ContentCard, "id"> {
  switch (type) {
    case "awards":
      return {
        type,
        name: "",
        description: "",
        payload: { icon: "lightning", title: "", description: "" },
      };
    case "articles":
      return {
        type,
        name: "",
        description: "",
        payload: { title: "", url: "", description: "" },
      };
    case "contacts":
      return {
        type,
        name: "",
        description: "",
        payload: { channel: "Email", icon: "email", value: "" },
      };
    case "why-us":
    case "included":
    case "special-offer":
    default:
      return {
        type,
        name: "",
        description: "",
        payload: { icon: "chart", title: "", description: "" },
      };
  }
}

export function createEmptyContentCombo(type: BlockType): Omit<ContentBlock, "id"> {
  if (isCardsOnlyLibraryBlockType(type)) {
    return {
      name: "Настройки",
      type,
      description: "Срок и текст условия спец. предложения",
      defaultContent: {
        offerDeadlineDays: 14,
        introText: "",
      },
    };
  }

  if (isCardComboBlockType(type)) {
    return {
      name: "",
      type,
      description: "",
      cardIds: [],
      defaultContent: {},
    };
  }

  return {
    name: "",
    type,
    description: "",
    defaultContent: getDefaultInlineContentForType(type),
  };
}

function getDefaultInlineContentForType(type: BlockType): Record<string, unknown> {
  switch (type) {
    case "text":
      return createEmptyTextVariantContent();
    case "benefits":
      return { items: [""] };
    case "guarantees":
      return { period: "", text: "" };
    case "contacts":
      return getDefaultContactsBlockContent();
    case "special-offer":
      return {
        offerDeadlineDays: 14,
        introText: "",
      };
    default:
      return { text: "" };
  }
}
