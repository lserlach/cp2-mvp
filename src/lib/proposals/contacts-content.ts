import { generateId } from "@/lib/store-utils";
import type { ContactCard, ContactCardIcon } from "@/types";

export const CONTACT_CARD_ICON_OPTIONS: Array<{ value: ContactCardIcon; label: string }> = [
  { value: "email", label: "Email" },
  { value: "telegram", label: "Telegram" },
  { value: "phone", label: "Телефон" },
  { value: "max", label: "MAX" },
  { value: "link", label: "Ссылка" },
];

export const DEFAULT_CONTACT_CARDS: ContactCard[] = [
  {
    id: "contact-default-email",
    channel: "Email",
    icon: "email",
    value: "hello@makedifference.ru",
  },
  {
    id: "contact-default-telegram",
    channel: "Telegram",
    icon: "telegram",
    value: "@makediff",
  },
  {
    id: "contact-default-phone",
    channel: "Телефон",
    icon: "phone",
    value: "+7 901 078-92-93",
  },
  {
    id: "contact-default-max",
    channel: "MAX",
    icon: "max",
    value: "https://max.ru/u/f9LHodD0cOJfyaY261CqLdeBJWkTBrXZWNt8VR03SKvu-YN13dyobzdJuI4",
  },
];

function normalizeContactCard(raw: unknown, index: number): ContactCard | null {
  if (!raw || typeof raw !== "object") return null;

  const card = raw as Partial<ContactCard>;
  const channel = typeof card.channel === "string" ? card.channel.trim() : "";
  const value = typeof card.value === "string" ? card.value.trim() : "";
  const icon = CONTACT_CARD_ICON_OPTIONS.some((option) => option.value === card.icon)
    ? (card.icon as ContactCardIcon)
    : "link";
  const mediaId = typeof card.mediaId === "string" && card.mediaId ? card.mediaId : undefined;
  const mediaSrc = typeof card.mediaSrc === "string" && card.mediaSrc ? card.mediaSrc : undefined;

  if (!channel && !value) return null;

  return {
    id: typeof card.id === "string" && card.id ? card.id : generateId("contact"),
    channel: channel || CONTACT_CARD_ICON_OPTIONS.find((option) => option.value === icon)?.label || "Контакт",
    icon,
    value,
    ...(mediaId ? { mediaId } : {}),
    ...(mediaSrc ? { mediaSrc } : {}),
  };
}

function migrateLegacyContacts(content: Record<string, unknown>): ContactCard[] {
  const legacyItems: Array<{ channel: string; icon: ContactCardIcon; value: string }> = [];

  if (typeof content.email === "string" && content.email.trim()) {
    legacyItems.push({ channel: "Email", icon: "email", value: content.email.trim() });
  }
  if (typeof content.telegram === "string" && content.telegram.trim()) {
    legacyItems.push({ channel: "Telegram", icon: "telegram", value: content.telegram.trim() });
  }
  if (typeof content.phone === "string" && content.phone.trim()) {
    legacyItems.push({ channel: "Телефон", icon: "phone", value: content.phone.trim() });
  }
  if (typeof content.max === "string" && content.max.trim()) {
    legacyItems.push({ channel: "MAX", icon: "max", value: content.max.trim() });
  }

  return legacyItems.map((item) => ({
    id: generateId("contact"),
    ...item,
  }));
}

export function resolveContactsContent(content?: Record<string, unknown> | null): { contacts: ContactCard[] } {
  const contactsRaw = content?.contacts;

  if (Array.isArray(contactsRaw) && contactsRaw.length > 0) {
    const contacts = contactsRaw
      .map((card, index) => normalizeContactCard(card, index))
      .filter((card): card is ContactCard => card !== null);

    if (contacts.length > 0) {
      return { contacts };
    }
  }

  if (content && (content.email || content.telegram || content.phone || content.max)) {
    return { contacts: migrateLegacyContacts(content) };
  }

  return {
    contacts: DEFAULT_CONTACT_CARDS.map((card) => ({ ...card, id: generateId("contact") })),
  };
}

export function getDefaultContactsBlockContent(): { contacts: ContactCard[] } {
  return {
    contacts: DEFAULT_CONTACT_CARDS.map((card) => ({ ...card, id: generateId("contact") })),
  };
}

export function getContactHref(contact: ContactCard): string {
  switch (contact.icon) {
    case "email":
      return `mailto:${contact.value}`;
    case "telegram":
      return `https://t.me/${contact.value.replace(/^@/, "")}`;
    case "phone":
      return `tel:${contact.value.replace(/[\s()-]/g, "")}`;
    case "max":
      return contact.value.startsWith("http") ? contact.value : `https://max.ru/u/${contact.value.replace(/^@/, "")}`;
    case "link":
    default:
      return contact.value.startsWith("http") ? contact.value : `https://${contact.value}`;
  }
}

export function getContactButtonLabel(contact: ContactCard): string {
  if (contact.icon === "max" && contact.value.startsWith("http")) {
    return contact.channel || "MAX";
  }
  return contact.value || contact.channel;
}

export function createEmptyContactCard(icon: ContactCardIcon = "email"): ContactCard {
  return {
    id: generateId("contact"),
    channel: CONTACT_CARD_ICON_OPTIONS.find((option) => option.value === icon)?.label ?? "Контакт",
    icon,
    value: "",
  };
}
