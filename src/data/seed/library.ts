import { testPublicProposal } from "./test-public-proposal";
import type {
  LibraryStage,
  PaymentSchedule,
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
import { seedCases } from "./cases";
import { seedTemplates } from "./templates";
import { TEAM_PHOTOS } from "@/lib/proposals/team-photos";
import { UNSPLASH } from "./unsplash-images";

export { seedCases, seedTemplates };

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

export const seedPaymentSchedules: PaymentSchedule[] = [
  {
    id: "pay-1",
    name: "50/50 по этапам",
    description: "50% предоплата за этап + 50% постоплата за этап",
    items: [
      { percent: 50, moment: "Предоплата за этап", conditions: "Перед началом этапа" },
      { percent: 50, moment: "Постоплата за этап", conditions: "После завершения этапа" },
    ],
  },
  {
    id: "pay-4",
    name: "Индивидуальный",
    description: "График с датами, суммами и этапами задаётся вручную",
    items: [{ percent: 100, moment: "По договорённости", conditions: "Индивидуальная таблица платежей" }],
  },
];

export const seedContentBlocks: ContentBlock[] = [
  { id: "block-1", name: "Почему MakeDifference", type: "why-us", description: "Преимущества работы с нами", defaultContent: getDefaultWhyUsBlockContent() },
  { id: "block-9", name: "Награды и достижения", type: "awards", description: "Награды и рейтинги агентства", defaultContent: { cards: [
    { id: "award-seed-1", icon: "lightning", title: "Фриланс-команда года", description: "1 место в премии «Золотое копьё»" },
    { id: "award-seed-2", icon: "lightning", title: "1 место", description: "в премии «Золотое копьё»\nв номинации «Образование»" },
    { id: "award-seed-3", icon: "rank", title: "ТОП-1", description: "В рейтинге веб-разработчиков\nfreelance.ru" },
    { id: "award-seed-4", icon: "rank", title: "ТОП-1", description: "В общем рейтинге\nfreelance.ru" },
  ] } },
  { id: "block-10", name: "Наши статьи", type: "articles", description: "Полезные материалы и экспертные статьи", defaultContent: { articles: [{ title: "Design-first: как мы проектируем цифровые продукты", url: "https://makedifference.ru/blog/design-first", description: "Почему UX и прототипы идут раньше разработки", imageUrl: UNSPLASH.articles.design }] } },
  { id: "block-2", name: "Работа по договору", type: "text", description: "Юридические гарантии", defaultContent: { text: "Работаем по официальному договору с фиксированной стоимостью этапов." } },
  { id: "block-3", name: "Гарантия", type: "guarantees", description: "Гарантийный период", defaultContent: { period: "3 месяца", text: "Бесплатное исправление багов в течение гарантийного периода." } },
  { id: "block-4", name: "Личный менеджер", type: "benefits", description: "Персональный менеджер проекта", defaultContent: { items: ["Единая точка контакта", "Еженедельные статусы"] } },
  { id: "block-5", name: "Ежедневные отчёты", type: "text", description: "Прозрачность процесса", defaultContent: { text: "Ежедневные отчёты о прогрессе в удобном формате." } },
  { id: "block-6", name: "Поэтапное согласование", type: "benefits", description: "Контроль на каждом этапе", defaultContent: { items: ["Согласование перед следующим этапом", "Без сюрпризов в конце"] } },
  { id: "block-7", name: "Контакты", type: "contacts", description: "Контактная информация", defaultContent: { email: "hello@makedifference.ru", telegram: "@makediff", phone: "+7 901 078-92-93", max: "https://max.ru/u/f9LHodD0cOJfyaY261CqLdeBJWkTBrXZWNt8VR03SKvu-YN13dyobzdJuI4" } },
  { id: "block-8", name: "Что включено в стоимость", type: "included", description: "Состав работ", defaultContent: { cards: [
    { id: "inc-seed-1", icon: "code", title: "Тестирование кода", description: "Мы проводим ручное и автоматизированное тестирование на каждом этапе разработки, чтобы исключить критические ошибки до релиза." },
    { id: "inc-seed-2", icon: "chart", title: "Отчёт о проделанной работе", description: "Еженедельные отчёты с описанием выполненных задач, статусом этапов и планом на следующую неделю — вы всегда в курсе прогресса." },
    { id: "inc-seed-3", icon: "document", title: "Документация кода", description: "Полная техническая документация, README и комментарии в коде — чтобы ваша команда могла поддерживать продукт самостоятельно." },
    { id: "inc-seed-4", icon: "shield", title: "Гарантия на разработку", description: "3 месяца бесплатной поддержки после сдачи проекта: исправление багов, консультации и мелкие доработки в рамках ТЗ." },
  ] } },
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
      return { scheduleId: "pay-3" };
    case "cases":
      return { caseIds: ["case-rumberg", "case-sk-group"] };
    case "contacts":
      return {
        email: "hello@makedifference.ru",
        telegram: "@makediff",
        phone: "+7 901 078-92-93",
        max: "https://max.ru/u/f9LHodD0cOJfyaY261CqLdeBJWkTBrXZWNt8VR03SKvu-YN13dyobzdJuI4",
      };
    case "why-us":
      return getDefaultWhyUsBlockContent();
    case "awards":
      return getDefaultAwardsBlockContent();
    case "included":
      return getDefaultIncludedBlockContent();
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
    paymentScheduleId: "pay-3",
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
    paymentScheduleId: "pay-3",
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
    paymentScheduleId: "pay-3",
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
