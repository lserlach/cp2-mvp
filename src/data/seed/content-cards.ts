import type { ContentCard, IncludedCardIcon } from "@/types";
import { DEFAULT_WHY_US_CARDS } from "@/lib/proposals/why-us-content";
import { INCLUDED_CARD_MEDIA_IDS } from "@/lib/proposals/included-icons";
import { UNSPLASH } from "@/data/seed/unsplash-images";

function cardFromIncluded(
  id: string,
  type: ContentCard["type"],
  icon: IncludedCardIcon,
  title: string,
  description: string
): ContentCard {
  const payload: Record<string, string> = { icon, title, description };

  if (type === "why-us" || type === "included") {
    payload.mediaId = INCLUDED_CARD_MEDIA_IDS[icon];
  }

  return {
    id,
    type,
    name: title,
    description,
    payload,
  };
}

function cardFromAward(
  id: string,
  icon: string,
  title: string,
  description: string,
  year?: number
): ContentCard {
  return {
    id,
    type: "awards",
    name: title,
    description,
    payload: { icon, title, description, ...(year ? { year } : {}) },
  };
}

function cardFromArticle(
  id: string,
  title: string,
  url: string,
  description: string,
  imageUrl?: string
): ContentCard {
  return {
    id,
    type: "articles",
    name: title,
    description,
    payload: { title, url, description, ...(imageUrl ? { imageUrl } : {}) },
  };
}

function cardFromContact(
  id: string,
  channel: string,
  icon: string,
  value: string
): ContentCard {
  return {
    id,
    type: "contacts",
    name: channel,
    description: value,
    payload: { channel, icon, value },
  };
}

export const seedContentCards: ContentCard[] = [
  ...DEFAULT_WHY_US_CARDS.map((card) =>
    cardFromIncluded(card.id, "why-us", card.icon, card.title, card.description)
  ),
  cardFromIncluded(
    "why-ent-1",
    "why-us",
    "shield",
    "Enterprise-процессы",
    "SLA, регламенты, безопасность данных и согласования с IT-отделом клиента"
  ),
  cardFromIncluded(
    "why-ent-2",
    "why-us",
    "document",
    "Документирование",
    "Техническая и пользовательская документация на каждом этапе"
  ),
  cardFromIncluded(
    "why-ent-3",
    "why-us",
    "chart",
    "Предсказуемые сроки",
    "Поэтапная смета и контрольные точки без скрытых работ"
  ),
  cardFromIncluded(
    "why-ent-4",
    "why-us",
    "code",
    "Интеграции",
    "Опыт подключения CRM, ERP, 1С и корпоративных SSO"
  ),
  cardFromIncluded(
    "inc-seed-1",
    "included",
    "code",
    "Тестирование кода",
    "Мы проводим ручное и автоматизированное тестирование на каждом этапе разработки, чтобы исключить критические ошибки до релиза."
  ),
  cardFromIncluded(
    "inc-seed-2",
    "included",
    "chart",
    "Отчёт о проделанной работе",
    "Еженедельные отчёты с описанием выполненных задач, статусом этапов и планом на следующую неделю — вы всегда в курсе прогресса."
  ),
  cardFromIncluded(
    "inc-seed-3",
    "included",
    "document",
    "Документация кода",
    "Полная техническая документация, README и комментарии в коде — чтобы ваша команда могла поддерживать продукт самостоятельно."
  ),
  cardFromIncluded(
    "inc-seed-4",
    "included",
    "shield",
    "Гарантия на разработку",
    "3 месяца бесплатной поддержки после сдачи проекта: исправление багов, консультации и мелкие доработки в рамках ТЗ."
  ),
  cardFromIncluded(
    "inc-min-1",
    "included",
    "code",
    "Разработка по ТЗ",
    "Реализация согласованного функционала в рамках утверждённых этапов."
  ),
  cardFromIncluded(
    "inc-min-2",
    "included",
    "chart",
    "Еженедельный статус",
    "Краткий отчёт о прогрессе и план на следующую неделю."
  ),
  cardFromIncluded(
    "inc-min-3",
    "included",
    "shield",
    "Гарантия 3 месяца",
    "Исправление багов после сдачи проекта."
  ),
  cardFromIncluded(
    "gift-seed-1",
    "special-offer",
    "shield",
    "Дополнительный месяц гарантии",
    "Продлеваем гарантийную поддержку на 1 месяц сверх базового пакета — без дополнительной оплаты."
  ),
  cardFromIncluded(
    "gift-seed-2",
    "special-offer",
    "document",
    "Логотип и гайдбук в подарок",
    "Разработка логотипа и бренд-гайдбука для вашего продукта — в подарок при быстром решении."
  ),
  cardFromIncluded(
    "gift-seed-3",
    "special-offer",
    "chart",
    "Просчёт юнит-экономики проекта",
    "Модель юнит-экономики с ключевыми метриками, сценариями окупаемости и рекомендациями по монетизации."
  ),
  cardFromAward(
    "award-seed-1",
    "lightning",
    "Фриланс-команда года",
    "1 место в премии «Золотое копьё»",
    2024
  ),
  cardFromAward(
    "award-seed-2",
    "lightning",
    "1 место",
    "в премии «Золотое копьё»\nв номинации «Образование»",
    2023
  ),
  cardFromAward("award-seed-3", "rank", "ТОП-1", "В рейтинге веб-разработчиков\nfreelance.ru"),
  cardFromAward("award-seed-4", "rank", "ТОП-1", "В общем рейтинге\nfreelance.ru"),
  cardFromAward("award-short-1", "lightning", "Фриланс-команда года", "«Золотое копьё»"),
  cardFromAward("award-short-2", "rank", "ТОП-1", "freelance.ru — веб-разработка"),
  cardFromAward("award-short-3", "rank", "ТОП-1", "freelance.ru — общий рейтинг"),
  cardFromArticle(
    "article-design-first",
    "Design-first: как мы проектируем цифровые продукты",
    "https://makedifference.ru/blog/design-first",
    "Почему UX и прототипы идут раньше разработки",
    UNSPLASH.articles.design
  ),
  cardFromArticle(
    "article-mobile-launch",
    "Чек-лист запуска мобильного приложения",
    "https://makedifference.ru/blog/mobile-launch-checklist",
    "От TestFlight до публикации в сторах",
    UNSPLASH.articles.mobile
  ),
  cardFromArticle(
    "article-dev-estimate",
    "Как считать стоимость разработки",
    "https://makedifference.ru/blog/development-estimate",
    "Прозрачная смета без скрытых этапов",
    UNSPLASH.articles.estimate
  ),
  cardFromContact("contact-email-main", "Email", "email", "hello@makedifference.ru"),
  cardFromContact("contact-telegram-main", "Telegram", "telegram", "@makediff"),
  cardFromContact("contact-phone-main", "Телефон", "phone", "+7 901 078-92-93"),
  cardFromContact(
    "contact-max-main",
    "MAX",
    "max",
    "https://max.ru/u/f9LHodD0cOJfyaY261CqLdeBJWkTBrXZWNt8VR03SKvu-YN13dyobzdJuI4"
  ),
  cardFromContact("contact-email-sales", "Email", "email", "sales@makedifference.ru"),
  cardFromContact("contact-telegram-sales", "Telegram", "telegram", "@makediff_sales"),
];

export const WHY_US_STANDARD_CARD_IDS = DEFAULT_WHY_US_CARDS.map((card) => card.id);
export const WHY_US_ENTERPRISE_CARD_IDS = ["why-ent-1", "why-ent-2", "why-ent-3", "why-ent-4"];
export const INCLUDED_FULL_CARD_IDS = ["inc-seed-1", "inc-seed-2", "inc-seed-3", "inc-seed-4"];
export const INCLUDED_MIN_CARD_IDS = ["inc-min-1", "inc-min-2", "inc-min-3"];
export const SPECIAL_OFFER_DEFAULT_CARD_IDS = ["gift-seed-1", "gift-seed-2", "gift-seed-3"];
export const AWARDS_FULL_CARD_IDS = ["award-seed-1", "award-seed-2", "award-seed-3", "award-seed-4"];
export const AWARDS_SHORT_CARD_IDS = ["award-short-1", "award-short-2", "award-short-3"];
export const ARTICLES_DESIGN_CARD_IDS = ["article-design-first"];
export const ARTICLES_DEV_CARD_IDS = ["article-mobile-launch", "article-dev-estimate"];
export const CONTACT_MAIN_CARD_IDS = [
  "contact-email-main",
  "contact-telegram-main",
  "contact-phone-main",
  "contact-max-main",
];
export const CONTACT_SALES_CARD_IDS = ["contact-email-sales", "contact-telegram-sales"];
