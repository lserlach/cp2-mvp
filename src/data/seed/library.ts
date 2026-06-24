import { testPublicProposal } from "./test-public-proposal";
import type {
  LibraryStage,
  ContentBlock,
  DealSummary,
  MissingInfoItem,
  ActivityEvent,
  Proposal,
  ProposalBlock,
} from "@/types";
import { DEFAULT_SECTIONS } from "@/types";
import { getTeamIdsForProposalType } from "@/lib/proposals/team-templates";
import { getDefaultIncludedBlockContent } from "@/lib/proposals/included-content";
import { getDefaultWhyUsBlockContent } from "@/lib/proposals/why-us-content";
import { getDefaultAwardsBlockContent } from "@/lib/proposals/awards-content";
import { getDefaultContactsBlockContent } from "@/lib/proposals/contacts-content";
import { getDefaultSpecialOfferBlockContent } from "@/lib/proposals/special-offer-content";
import { createTextVariantContentFromMarkdown } from "@/lib/library/content-text-variant";
import {
  ARTICLES_DESIGN_CARD_IDS,
  ARTICLES_DEV_CARD_IDS,
  AWARDS_FULL_CARD_IDS,
  AWARDS_SHORT_CARD_IDS,
  CONTACT_MAIN_CARD_IDS,
  CONTACT_SALES_CARD_IDS,
  INCLUDED_FULL_CARD_IDS,
  INCLUDED_MIN_CARD_IDS,
  WHY_US_ENTERPRISE_CARD_IDS,
  WHY_US_STANDARD_CARD_IDS,
} from "./content-cards";
import { seedCases } from "./cases";
import { seedTemplates } from "./templates";
import { seedPaymentSchedules } from "./payment-schedules";
import { TEAM_PHOTOS } from "@/lib/proposals/team-photos";
import { UNSPLASH } from "./unsplash-images";

export { seedCases, seedTemplates };
export { seedContentCards } from "./content-cards";

export const seedEmployees = [
  {
    id: "emp-1",
    name: "Стрельченко Софья",
    role: "Дизайнер",
    description: "UX/UI-дизайн, прототипирование и визуальная концепция",
    photo: TEAM_PHOTOS["emp-1"],
    experienceYears: 4,
    stageTags: ["design"],
    active: true,
  },
  {
    id: "emp-2",
    name: "Камяк Алексей",
    role: "Тимлид команды разработки",
    description: "Руководит разработкой, архитектура и code review",
    photo: TEAM_PHOTOS["emp-2"],
    experienceYears: 8,
    stageTags: ["development", "leadership"],
    active: true,
  },
  {
    id: "emp-3",
    name: "Жуковский Владислав",
    role: "Тимлид команды разработки",
    description: "Руководит разработкой, интеграции и техническое планирование",
    photo: TEAM_PHOTOS["emp-3"],
    experienceYears: 7,
    stageTags: ["development", "leadership"],
    active: true,
  },
  {
    id: "emp-4",
    name: "Подгорный Никита",
    role: "Менеджер проекта",
    description: "Ведёт проекты от брифа до запуска",
    photo: TEAM_PHOTOS["emp-4"],
    experienceYears: 6,
    stageTags: ["management"],
    active: true,
  },
  {
    id: "emp-5",
    name: "Синкевич Валерия",
    role: "Операционный директор",
    description: "Операционное управление и контроль качества процессов",
    photo: TEAM_PHOTOS["emp-5"],
    experienceYears: 10,
    stageTags: ["management", "leadership"],
    active: true,
  },
  {
    id: "emp-6",
    name: "Шпис Петр",
    role: "Основатель компании",
    description: "Стратегия проекта и ключевые решения",
    photo: TEAM_PHOTOS["emp-6"],
    experienceYears: 12,
    stageTags: ["leadership"],
    active: true,
  },
  {
    id: "emp-7",
    name: "Антон Зыков",
    role: "Разработчик",
    description: "Frontend и backend разработка",
    photo: TEAM_PHOTOS["emp-7"],
    experienceYears: 5,
    stageTags: ["development"],
    active: true,
  },
  {
    id: "emp-8",
    name: "Залюбовин Павел",
    role: "Разработчик",
    description: "Разработка и интеграции",
    photo: TEAM_PHOTOS["emp-8"],
    experienceYears: 4,
    stageTags: ["development"],
    active: true,
  },
  {
    id: "emp-9",
    name: "Морозов Денис",
    role: "Разработчик",
    description: "Разработка продуктовых фич и поддержка релизов",
    photo: TEAM_PHOTOS["emp-9"],
    experienceYears: 3,
    stageTags: ["development"],
    active: true,
  },
] satisfies import("@/types").Employee[];

export const seedStages: LibraryStage[] = [
  {
    id: "stage-ux",
    name: "UX-макеты",
    description: "Wireframes, пользовательские сценарии и структура экранов",
    result: "UX-макеты и карта экранов",
    durationDays: 5,
    cost: 80_000,
    costCalcMode: "hourly",
    hourlyRate: 2000,
  },
  {
    id: "stage-ui",
    name: "UI-макеты",
    description: "Визуальный дизайн, UI-kit и адаптивные макеты",
    result: "Figma-макеты всех экранов",
    durationDays: 10,
    cost: 160_000,
    costCalcMode: "hourly",
    hourlyRate: 2000,
  },
  {
    id: "stage-proto",
    name: "Кликабельные прототипы и ТЗ",
    description: "Интерактивный прототип и техническое задание для разработки",
    result: "Кликабельный прототип и ТЗ",
    durationDays: 5,
    cost: 80_000,
    costCalcMode: "hourly",
    hourlyRate: 2000,
  },
  {
    id: "stage-launch",
    name: "Тестирование и запуск",
    description: "QA, исправление багов и деплой",
    result: "Запуск",
    durationDays: 5,
    cost: 80_000,
    costCalcMode: "hourly",
    hourlyRate: 2000,
  },
];

export const seedContentBlocks: ContentBlock[] = [
  {
    id: "block-1",
    name: "Стандартный",
    type: "why-us",
    description: "Ключевые преимущества агентства",
    cardIds: WHY_US_STANDARD_CARD_IDS,
    defaultContent: {},
  },
  {
    id: "block-1-enterprise",
    name: "Для enterprise",
    type: "why-us",
    description: "Акцент на масштаб и процессы",
    cardIds: WHY_US_ENTERPRISE_CARD_IDS,
    defaultContent: {},
  },
  {
    id: "block-9",
    name: "Полный список",
    type: "awards",
    description: "Все ключевые награды и рейтинги",
    cardIds: AWARDS_FULL_CARD_IDS,
    defaultContent: {},
  },
  {
    id: "block-9-short",
    name: "ТОП-3",
    type: "awards",
    description: "Краткий блок с главными достижениями",
    cardIds: AWARDS_SHORT_CARD_IDS,
    defaultContent: {},
  },
  {
    id: "block-10",
    name: "Design & product",
    type: "articles",
    description: "Материалы про UX и продукт",
    cardIds: ARTICLES_DESIGN_CARD_IDS,
    defaultContent: {},
  },
  {
    id: "block-10-dev",
    name: "Разработка",
    type: "articles",
    description: "Статьи про запуск и оценку разработки",
    cardIds: ARTICLES_DEV_CARD_IDS,
    defaultContent: {},
  },
  {
    id: "block-2",
    name: "Работа по договору",
    type: "text",
    description: "Юридические гарантии",
    defaultContent: createTextVariantContentFromMarkdown(
      "Работаем по официальному договору с фиксированной стоимостью этапов.",
      "text-block-2"
    ),
  },
  {
    id: "block-5",
    name: "Ежедневные отчёты",
    type: "text",
    description: "Прозрачность процесса",
    defaultContent: createTextVariantContentFromMarkdown(
      "Ежедневные отчёты о прогрессе в удобном формате.",
      "text-block-5"
    ),
  },
  {
    id: "block-2-process",
    name: "Design-first подход",
    type: "text",
    description: "Описание методологии",
    defaultContent: createTextVariantContentFromMarkdown(
      "Сначала проектируем UX и прототипы, согласовываем с вами — и только потом пишем код. Это снижает риск переделок и ускоряет запуск.",
      "text-block-2-process"
    ),
  },
  {
    id: "block-7",
    name: "Основные",
    type: "contacts",
    description: "Общие контакты агентства",
    cardIds: CONTACT_MAIN_CARD_IDS,
    defaultContent: {},
  },
  {
    id: "block-7-sales",
    name: "Отдел продаж",
    type: "contacts",
    description: "Контакты для первичных запросов",
    cardIds: CONTACT_SALES_CARD_IDS,
    defaultContent: {},
  },
  {
    id: "block-8",
    name: "Полный состав",
    type: "included",
    description: "Все работы, включённые в стоимость",
    cardIds: INCLUDED_FULL_CARD_IDS,
    defaultContent: {},
  },
  {
    id: "block-8-min",
    name: "Базовый состав",
    type: "included",
    description: "Минимальный набор для небольших проектов",
    cardIds: INCLUDED_MIN_CARD_IDS,
    defaultContent: {},
  },
  {
    id: "block-special-offer-settings",
    name: "Условия спец. предложения",
    type: "special-offer",
    description: "Срок подписания и текст над списком подарков",
    defaultContent: {
      offerDeadlineDays: 14,
      introText: "При подписании коммерческого предложения в течение 14 дней вы получаете:",
    },
  },
  {
    id: "team-combo-design",
    name: "Дизайн",
    type: "team",
    description: "Команда для дизайн-проектов",
    cardIds: getTeamIdsForProposalType("design"),
    defaultContent: {},
  },
  {
    id: "team-combo-design-dev",
    name: "Дизайн + разработка",
    type: "team",
    description: "Полная команда для комплексных проектов",
    cardIds: getTeamIdsForProposalType("design_development"),
    defaultContent: {},
  },
  {
    id: "team-combo-dev",
    name: "Разработка",
    type: "team",
    description: "Команда для проектов разработки",
    cardIds: getTeamIdsForProposalType("development"),
    defaultContent: {},
  },
  {
    id: "cases-combo-showcase",
    name: "Витрина",
    type: "cases",
    description: "Ключевые кейсы для публичного КП",
    cardIds: ["case-showchinese", "case-cryptolabs", "case-rumberg", "case-sk-group", "case-tia"],
    defaultContent: {},
  },
  {
    id: "cases-combo-b2b",
    name: "B2B и enterprise",
    type: "cases",
    description: "Кейсы для корпоративных клиентов",
    cardIds: ["case-rumberg", "case-norma-tek-energo"],
    defaultContent: {},
  },
  {
    id: "cases-combo-corporate",
    name: "Корпоративные",
    type: "cases",
    description: "Сайты и сервисы для крупного бизнеса",
    cardIds: ["case-sk-group"],
    defaultContent: {},
  },
];

export const seedSummaries: DealSummary[] = [
  {
    dealId: "deal-demo-full",
    clientWants: "Личный кабинет для 200–300 B2B-клиентов с заказами, документами и интеграцией с 1С",
    projectType: "Веб-сервис / личный кабинет",
    mainFunctionality: "Авторизация, заказы, документы, акты сверки, интеграция 1С, уведомления, админ-панель",
    workFormat: "Design-first: UX/UI → прототипы → разработка",
    budgetHint: "3.2–3.8 млн рублей (озвучено на созвоне)",
    timelineHint: "4–5 месяцев, запуск к концу Q3 2025",
    objections: ["Сроки интеграции с 1С", "Согласование с IT-отделом"],
    nextStep: "Подготовить и отправить КП с разбивкой по этапам",
    updatedAt: "2025-06-06T15:30:00",
  },
];

export const seedMissingInfo: MissingInfoItem[] = [
  { id: "mi-1", dealId: "deal-demo-full", text: "Не согласован окончательный состав личного кабинета", checked: false, hidden: false },
  { id: "mi-2", dealId: "deal-demo-full", text: "Не уточнено наличие готового фирменного стиля", checked: false, hidden: false },
  { id: "mi-3", dealId: "deal-demo-full", text: "Нет информации о желаемой дате запуска", checked: false, hidden: false },
  { id: "mi-4", dealId: "deal-demo-full", text: "Не определён объём интеграции с 1С (какие документы синхронизировать)", checked: false, hidden: false },
];

export const seedActivity: ActivityEvent[] = [
  { id: "act-1", type: "proposal_opened", dealId: "deal-2", proposalId: "prop-2", title: "Клиент открыл КП", description: "АО «МедСервис» просмотрел страницу КП", createdAt: "2025-06-09T14:20:00", read: false },
  { id: "act-2", type: "pdf_downloaded", dealId: "deal-2", proposalId: "prop-2", title: "Клиент скачал PDF", description: "PDF КП для МедСервис", createdAt: "2025-06-09T15:00:00", read: false },
  { id: "act-3", type: "transcript_added", dealId: "deal-demo-full", title: "Добавлена транскрипция", description: "Звонок «Уточнение требований»", createdAt: "2025-06-06T14:30:00", read: true },
  { id: "act-4", type: "draft_created", dealId: "deal-demo-full", proposalId: "prop-demo-full", title: "Сформирован черновик КП", description: "Личный кабинет для B2B", createdAt: "2025-06-07T11:00:00", read: true },
  { id: "act-5", type: "price_changed", dealId: "deal-4", proposalId: "prop-4", title: "Изменена стоимость", description: "Альтернативный вариант 1.3 млн", createdAt: "2025-06-07T16:00:00", read: true },
  { id: "act-6", type: "amo_link_saved", dealId: "deal-8", proposalId: "prop-8", title: "Ссылка записана в AmoCRM", createdAt: "2025-06-04T16:00:00", read: true },
  { id: "act-7", type: "ping_task_created", dealId: "deal-2", title: "Создана задача на пинг", createdAt: "2025-06-09T11:30:00", read: true },
  { id: "act-8", type: "proposal_published", dealId: "deal-8", proposalId: "prop-8", title: "КП опубликовано", description: "Портал для подрядчиков — СтройГрупп", createdAt: "2025-06-10T09:00:00", read: false },
  { id: "act-9", type: "proposal_reopened", dealId: "deal-2", proposalId: "prop-2", title: "Клиент снова открыл КП", description: "АО «МедСервис»", createdAt: "2025-06-10T16:45:00", read: false },
];

function createBlocks(title: string, clientName: string): ProposalBlock[] {
  return DEFAULT_SECTIONS.map((s, i) => ({
    id: `block-${i}`,
    type: s.type,
    title: s.title,
    content: getDefaultBlockContent(s.type, title, clientName),
    visible: true,
    order: i,
    reviewStatus: "ready" as const,
  }));
}

function getDefaultBlockContent(type: string, title: string, clientName: string): Record<string, unknown> {
  switch (type) {
    case "cover":
      return { projectTitle: title, clientName, subtitle: "Коммерческое предложение" };
    case "text":
      return { text: "Содержание раздела будет сгенерировано AI на основе материалов сделки." };
    case "features":
      return { items: ["Функциональность 1", "Функциональность 2", "Функциональность 3"] };
    case "stages":
      return { stages: [] };
    case "team":
      return { memberIds: getTeamIdsForProposalType("design_development") };
    case "pricing":
      return { totalCost: 3500000, totalDays: 90, totalWeeks: 18, stages: [] };
    case "payment":
      return { scheduleId: "pay-1" };
    case "cases":
      return { caseIds: ["case-rumberg", "case-sk-group"] };
    case "contacts":
      return getDefaultContactsBlockContent();
    case "why-us":
      return getDefaultWhyUsBlockContent();
    case "awards":
      return getDefaultAwardsBlockContent();
    case "included":
      return getDefaultIncludedBlockContent();
    case "special-offer":
      return getDefaultSpecialOfferBlockContent();
    case "articles":
      return {
        articles: [
          {
            title: "Design-first: как мы проектируем цифровые продукты",
            url: "https://makedifference.ru/blog/design-first",
            description: "Почему UX и прототипы идут раньше разработки",
            imageUrl: UNSPLASH.articles.design,
          },
          {
            title: "Чек-лист запуска мобильного приложения",
            url: "https://makedifference.ru/blog/mobile-launch-checklist",
            description: "От TestFlight до публикации в сторах",
            imageUrl: UNSPLASH.articles.mobile,
          },
          {
            title: "Как считать стоимость разработки",
            url: "https://makedifference.ru/blog/development-estimate",
            description: "Прозрачная смета без скрытых этапов",
            imageUrl: UNSPLASH.articles.estimate,
          },
        ],
      };
    case "result":
      return { text: "Готовый личный кабинет с интеграцией и документацией." };
    case "pdf-download":
      return { label: "Скачать PDF" };
    default:
      return { text: "" };
  }
}

export const seedProposals: Proposal[] = [
  testPublicProposal,
  {
    id: "prop-demo-full",
    dealId: "deal-demo-full",
    title: "Личный кабинет для B2B-клиентов",
    clientName: "ООО «ТехноПром»",
    type: "design_development",
    status: "draft",
    workFormat: "exact_estimate",
    slug: "technoprom-b2b-cabinet",
    totalCost: 3500000,
    totalDurationWeeks: 18,
    blocks: createBlocks("Личный кабинет для B2B-клиентов", "ООО «ТехноПром»"),
    stages: [
      { id: "ps-1", order: 0, name: "Аналитика и UX", description: "Исследование и прототипы", result: "Прототип", durationWeeks: 4, cost: 700000, team: ["Стрельченко Софья", "Подгорный Никита"], dependsOnPrevious: false },
      { id: "ps-2", order: 1, name: "UI-дизайн", description: "Визуальный дизайн", result: "Figma-макеты", durationWeeks: 4, cost: 650000, team: ["Стрельченко Софья"], dependsOnPrevious: true },
      { id: "ps-3", order: 2, name: "Разработка", description: "Frontend + Backend + 1С", result: "Рабочий продукт", durationWeeks: 8, cost: 1700000, team: ["Антон Зыков", "Залюбовин Павел"], dependsOnPrevious: true },
      { id: "ps-4", order: 3, name: "Тестирование и запуск", description: "QA и деплой", result: "Запуск", durationWeeks: 2, cost: 450000, team: ["Камяк Алексей"], dependsOnPrevious: true },
    ],
    teamIds: getTeamIdsForProposalType("design_development"),
    caseIds: ["case-rumberg", "case-norma-tek-energo"],
    paymentScheduleId: "pay-1",
    responsible: "Пётр Шпис",
    createdAt: "2025-06-07T11:00:00",
    updatedAt: "2025-06-10T10:00:00",
    analytics: { views: 0, totalViewTimeSeconds: 0, pdfDownloaded: false, events: [] },
    wizardCompletedSteps: [1, 2, 3, 4, 5, 6],
  },
  {
    id: "prop-2",
    dealId: "deal-2",
    title: "Корпоративный сайт клиники",
    clientName: "АО «МедСервис»",
    type: "design_development",
    status: "published",
    workFormat: "exact_estimate",
    slug: "medservice-clinic",
    totalCost: 2800000,
    totalDurationWeeks: 14,
    blocks: createBlocks("Корпоративный сайт клиники", "АО «МедСервис»"),
    stages: [],
    teamIds: getTeamIdsForProposalType("design_development"),
    caseIds: ["case-sk-group"],
    paymentScheduleId: "pay-1",
    responsible: "Пётр Шпис",
    createdAt: "2025-05-25T10:00:00",
    updatedAt: "2025-06-01T12:00:00",
    publishedAt: "2025-06-01T12:00:00",
    analytics: {
      views: 5,
      firstOpenedAt: "2025-06-02T09:00:00",
      lastOpenedAt: "2025-06-09T14:20:00",
      totalViewTimeSeconds: 840,
      pdfDownloaded: true,
      pdfDownloadedAt: "2025-06-09T15:00:00",
      events: [
        { id: "e1", type: "opened", createdAt: "2025-06-02T09:00:00" },
        { id: "e2", type: "reopened", createdAt: "2025-06-09T14:20:00" },
        { id: "e3", type: "pdf", createdAt: "2025-06-09T15:00:00" },
      ],
    },
    wizardCompletedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
  },
  {
    id: "prop-4",
    dealId: "deal-4",
    title: "Telegram Mini App для доставки",
    clientName: "ИП Соколов",
    type: "development",
    status: "draft",
    workFormat: "standard",
    slug: "sokolov-delivery-miniapp",
    totalCost: 1500000,
    totalDurationWeeks: 8,
    blocks: createBlocks("Telegram Mini App", "ИП Соколов"),
    stages: [],
    teamIds: getTeamIdsForProposalType("development"),
    caseIds: ["case-robux"],
    responsible: "Пётр Шпис",
    createdAt: "2025-06-01T10:00:00",
    updatedAt: "2025-06-07T14:00:00",
    analytics: { views: 0, totalViewTimeSeconds: 0, pdfDownloaded: false, events: [] },
    wizardCompletedSteps: [1, 2, 3, 4, 5],
  },
  {
    id: "prop-6",
    dealId: "deal-6",
    title: "UX/UI-дизайн интернет-магазина",
    clientName: "ООО «ЭкоМаркет»",
    type: "design",
    status: "draft",
    workFormat: "design_first",
    slug: "ecomarket-redesign",
    totalCost: 850000,
    totalDurationWeeks: 8,
    blocks: createBlocks("UX/UI-дизайн", "ООО «ЭкоМаркет»"),
    stages: [],
    teamIds: getTeamIdsForProposalType("design"),
    caseIds: ["case-alr-lawyers"],
    responsible: "Пётр Шпис",
    createdAt: "2025-06-05T09:00:00",
    updatedAt: "2025-06-09T16:00:00",
    analytics: { views: 0, totalViewTimeSeconds: 0, pdfDownloaded: false, events: [] },
    wizardCompletedSteps: [1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: "prop-8",
    dealId: "deal-8",
    title: "Портал для подрядчиков",
    clientName: "Холдинг «СтройГрупп»",
    type: "design_development",
    status: "published",
    workFormat: "exact_estimate",
    slug: "stroygroup-portal",
    totalCost: 4200000,
    totalDurationWeeks: 20,
    blocks: createBlocks("Портал для подрядчиков", "Холдинг «СтройГрупп»"),
    stages: [],
    teamIds: getTeamIdsForProposalType("design_development"),
    caseIds: ["case-rumberg", "case-norma-tek-energo"],
    paymentScheduleId: "pay-1",
    responsible: "Пётр Шпис",
    createdAt: "2025-04-20T10:00:00",
    updatedAt: "2025-06-04T15:00:00",
    publishedAt: "2025-06-04T15:00:00",
    analytics: {
      views: 12,
      firstOpenedAt: "2025-06-04T16:00:00",
      lastOpenedAt: "2025-06-08T11:00:00",
      totalViewTimeSeconds: 1920,
      pdfDownloaded: true,
      pdfDownloadedAt: "2025-06-05T10:00:00",
      events: [],
    },
    wizardCompletedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
  },
];
