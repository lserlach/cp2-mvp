import type { Proposal, ProposalBlock, ProposalStage } from "@/types";
import { sumStageDays } from "@/lib/proposals/stage-pricing";
import { getTeamIdsForProposalType } from "@/lib/proposals/team-templates";
import { buildPaymentBlockContent } from "@/lib/proposals/payment-schedule";
import { getDefaultSpecialOfferBlockContent } from "@/lib/proposals/special-offer-content";
import {
  MARKETPLACE_GAME_DESCRIPTION,
} from "./marketplace-game-content";

const MAKEDIFF_BLOG_IMAGE = {
  interfaceType:
    "https://admin.makediff.dev/uploads/Formaty_proekta_kak_vybrat_chto_podhodit_imenno_vam_45182e3911.svg",
  afterProject:
    "https://admin.makediff.dev/uploads/Chto_proishodit_posle_zaversheniya_proekta_1d8f9c238e.svg",
  workFormat:
    "https://admin.makediff.dev/uploads/Format_raboty_kak_vybrat_podhod_k_proektu_i_pochemu_eto_vazhno_cdb494174f.svg",
  designProcess:
    "https://admin.makediff.dev/uploads/Kak_my_proektiruem_dizajn_chto_vhodit_v_proczess_i_pochemu_eto_vazhno_b2ca94873f.svg",
} as const;

export const TEST_PUBLIC_PROPOSAL_ID = "prop-test-public";
export const TEST_PUBLIC_PROPOSAL_SLUG = "test-public-kp";

const workStartDate = "2026-06-20";
const teamIds = getTeamIdsForProposalType("design");

const designStages: ProposalStage[] = [
  {
    id: "mg-ps-1",
    order: 0,
    name: "UX-проектирование",
    description:
      "Прорабатываем структуру маркетплейса и основные пользовательские сценарии: регистрацию, каталог, карточку товара, оформление сделки, личные кабинеты, споры, комиссии и управление платформой.",
    result: "Согласованная структура маркетплейса, пользовательские сценарии и UX-макеты ключевых экранов.",
    durationWeeks: 1,
    durationDays: 5,
    cost: 80_000,
    team: ["Стрельченко Софья", "Подгорный Никита"],
    dependsOnPrevious: false,
  },
  {
    id: "mg-ps-2",
    order: 1,
    name: "UI-дизайн",
    description:
      "Разрабатываем визуальную концепцию платформы и дизайн ключевых экранов для покупателя, продавца и администратора, адаптивные версии и общий визуальный стиль.",
    result: "Готовый UI-дизайн будущего маркетплейса в Figma.",
    durationWeeks: 1,
    durationDays: 5,
    cost: 80_000,
    team: ["Стрельченко Софья"],
    dependsOnPrevious: true,
  },
  {
    id: "mg-ps-3",
    order: 2,
    name: "Кликабельный прототип и техническое задание",
    description:
      "Собираем кликабельный прототип по основным сценариям и готовим техническое задание для дальнейшей разработки MVP.",
    result: "Кликабельный прототип и техническое задание для разработки MVP.",
    durationWeeks: 1,
    durationDays: 5,
    cost: 80_000,
    team: ["Стрельченко Софья", "Подгорный Никита"],
    dependsOnPrevious: true,
  },
];

const mvpEstimateStages: ProposalStage[] = [
  {
    id: "mg-mvp-1",
    order: 0,
    name: "Каталог, категории и карточки товаров",
    description: "Главная, каталог, категории, списки предложений и карточки товаров.",
    result: "Рабочий каталог с категориями и карточками товаров.",
    durationWeeks: 2,
    durationDays: 8,
    cost: 128_000,
    team: ["Антон Зыков", "Залюбовин Павел"],
    dependsOnPrevious: false,
  },
  {
    id: "mg-mvp-2",
    order: 1,
    name: "Регистрация, личные кабинеты покупателя и продавца",
    description: "Регистрация, авторизация и личные кабинеты для покупателя и продавца.",
    result: "Личные кабинеты с профилями и базовыми настройками.",
    durationWeeks: 2,
    durationDays: 8,
    cost: 128_000,
    team: ["Антон Зыков"],
    dependsOnPrevious: true,
  },
  {
    id: "mg-mvp-3",
    order: 2,
    name: "Сделки, статусы, баланс и комиссии",
    description: "Механика безопасной сделки, статусы, баланс продавца и комиссии платформы.",
    result: "Рабочая логика сделок с заморозкой и начислением средств.",
    durationWeeks: 2,
    durationDays: 9,
    cost: 144_000,
    team: ["Антон Зыков", "Залюбовин Павел"],
    dependsOnPrevious: true,
  },
  {
    id: "mg-mvp-4",
    order: 3,
    name: "Платежная система и базовая система споров",
    description: "Подключение платежей и базовая обработка спорных ситуаций.",
    result: "Приём платежей и базовый сценарий споров.",
    durationWeeks: 2,
    durationDays: 7,
    cost: 112_000,
    team: ["Залюбовин Павел"],
    dependsOnPrevious: true,
  },
  {
    id: "mg-mvp-5",
    order: 4,
    name: "Административная панель и управление платформой",
    description: "Админ-панель для управления пользователями, категориями, сделками и комиссиями.",
    result: "Административная панель с ключевыми настройками.",
    durationWeeks: 1,
    durationDays: 5,
    cost: 80_000,
    team: ["Антон Зыков"],
    dependsOnPrevious: true,
  },
  {
    id: "mg-mvp-6",
    order: 5,
    name: "Тестирование, запуск и передача проекта",
    description: "QA, исправление багов, запуск и передача документации.",
    result: "Запущенный MVP и переданный проект.",
    durationWeeks: 1,
    durationDays: 3,
    cost: 48_000,
    team: ["Камяк Алексей"],
    dependsOnPrevious: true,
  },
];

const designTotalCost = designStages.reduce((sum, stage) => sum + stage.cost, 0);
const designTotalDays = sumStageDays(designStages);

const blocks: ProposalBlock[] = [
  {
    id: "test-block-cover",
    type: "cover",
    title: "Обложка",
    content: {
      projectTitle: "Разработка MVP игрового маркетплейса цифровых товаров",
      clientName: "",
      subtitle: "Коммерческое предложение",
    },
    visible: true,
    order: 0,
    reviewStatus: "ready",
  },
  {
    id: "test-block-desc",
    type: "text",
    title: "О проекте",
    content: { text: MARKETPLACE_GAME_DESCRIPTION },
    visible: true,
    order: 1,
    reviewStatus: "ready",
  },
  {
    id: "test-block-awards",
    type: "awards",
    title: "Награды и достижения",
    content: {
      subtitle: "Признание профессионального сообщества и независимых рейтингов",
      cards: [
        {
          id: "mg-award-1",
          icon: "lightning",
          title: "Фриланс-команда года",
          description: "1 место в премии «Золотое копьё»",
          year: 2024,
        },
        {
          id: "mg-award-2",
          icon: "lightning",
          title: "1 место",
          description: "в премии «Золотое копьё»\nв номинации «Образование»",
          year: 2023,
        },
        {
          id: "mg-award-3",
          icon: "rank",
          title: "ТОП-1",
          description: "В рейтинге веб-разработчиков\nfreelance.ru",
        },
        {
          id: "mg-award-4",
          icon: "rank",
          title: "ТОП-1",
          description: "В общем рейтинге\nfreelance.ru",
        },
      ],
    },
    visible: true,
    order: 2,
    reviewStatus: "ready",
  },
  {
    id: "test-block-team",
    type: "team",
    title: "Команда для вашего проекта",
    content: { memberIds: teamIds },
    visible: true,
    order: 3,
    reviewStatus: "ready",
  },
  {
    id: "test-block-why",
    type: "why-us",
    title: "Почему MakeDifference",
    content: {
      cards: [
        {
          id: "mg-why-1",
          icon: "chart",
          title: "Опыт сложной веб-разработки",
          description:
            "Мы специализируемся на разработке сложных веб-сервисов и веб-приложений, где важна не только визуальная часть, но и бизнес-логика, роли пользователей, личные кабинеты, интеграции и масштабирование.",
        },
        {
          id: "mg-why-2",
          icon: "code",
          title: "Разработка с нуля",
          description:
            "Проект будет реализован кастомно, без конструкторов и шаблонных решений. Это важно для маркетплейса, который планируется развивать, масштабировать и дорабатывать после запуска.",
        },
        {
          id: "mg-why-3",
          icon: "document",
          title: "Полный цикл работ",
          description:
            "Мы закрываем весь цикл: проектирование, дизайн, разработку, тестирование, запуск и гарантийную поддержку.",
        },
        {
          id: "mg-why-4",
          icon: "shield",
          title: "Проектный менеджер",
          description:
            "На проект подключается проектный менеджер. Он ведет коммуникацию, фиксирует задачи, контролирует этапы и регулярно сообщает о ходе работ.",
        },
      ],
    },
    visible: true,
    order: 4,
    reviewStatus: "ready",
  },
  {
    id: "test-block-pricing",
    type: "pricing",
    title: "Сроки и стоимость",
    content: {
      totalCost: designTotalCost,
      totalDays: designTotalDays,
      stageCostPrecision: "exact",
      stages: designStages,
      stageBlocks: [
        {
          id: "mg-block-design",
          name: "Проектирование MVP",
          stageCostPrecision: "exact",
          stages: designStages,
        },
        {
          id: "mg-block-mvp",
          name: "Предварительная оценка разработки MVP",
          stageCostPrecision: "approximate",
          stages: mvpEstimateStages,
        },
      ],
    },
    visible: true,
    order: 5,
    reviewStatus: "ready",
  },
  {
    id: "test-block-payment",
    type: "payment",
    title: "График оплаты",
    content: buildPaymentBlockContent({
      format: "fifty_fifty",
      workStartDate,
      stages: designStages,
      customRows: [],
    }),
    visible: true,
    order: 6,
    reviewStatus: "ready",
  },
  {
    id: "test-block-special-offer",
    type: "special-offer",
    title: "Подарок / спец. предложение",
    content: getDefaultSpecialOfferBlockContent(),
    visible: true,
    order: 7,
    reviewStatus: "ready",
  },
  {
    id: "test-block-included",
    type: "included",
    title: "Включено в стоимость проекта",
    content: {
      cards: [
        {
          id: "mg-inc-1",
          icon: "shield",
          title: "Личный менеджер",
          description:
            "Ваш персональный менеджер следит за соблюдением сроков, качеством работ и оперативно решает все возникающие вопросы",
        },
        {
          id: "mg-inc-2",
          icon: "document",
          title: "Гарантия результата",
          description:
            "Мы работаем до полного соответствия вашим ожиданиям. Количество правок не ограничено: дорабатываем проект, пока он не станет именно таким, как вам нужно",
        },
        {
          id: "mg-inc-3",
          icon: "code",
          title: "Поэтапное согласование",
          description:
            "Вы участвуете в каждом ключевом этапе, что исключает несоответствия и гарантирует, что финальный результат будет соответствовать вашим требованиям",
        },
        {
          id: "mg-inc-4",
          icon: "chart",
          title: "Ежедневные отчеты о работе",
          description:
            "Каждый день вы получаете актуальную информацию о ходе работ. Прозрачность процесса позволяет вам всегда быть в курсе и контролировать прогресс",
        },
      ],
    },
    visible: true,
    order: 8,
    reviewStatus: "ready",
  },
  {
    id: "test-block-cases",
    type: "cases",
    title: "Наши проекты",
    content: {
      caseIds: ["case-showchinese", "case-cryptolabs", "case-rumberg", "case-sk-group", "case-tia"],
    },
    visible: true,
    order: 9,
    reviewStatus: "ready",
  },
  {
    id: "test-block-articles",
    type: "articles",
    title: "Наши статьи",
    content: {
      articles: [
        {
          title: "Тип интерфейса: как выбрать, что подходит именно вам",
          url: "https://makediff.dev/blog/formaty-proekta-kak-vybrat-chto-podhodit-imenno-vam",
          date: "2025-11-20",
          imageUrl: MAKEDIFF_BLOG_IMAGE.interfaceType,
        },
        {
          title: "Что происходит после завершения проекта",
          url: "https://makediff.dev/blog/chto-proishodit-posle-zaversheniya-proekta",
          date: "2025-11-25",
          imageUrl: MAKEDIFF_BLOG_IMAGE.afterProject,
        },
        {
          title: "Формат работы: как выбрать подход к проекту и почему это важно",
          url: "https://makediff.dev/blog/format-raboty-kak-vybrat-podhod-k-proektu-i-pochemu-eto-vazhno",
          date: "2025-11-17",
          imageUrl: MAKEDIFF_BLOG_IMAGE.workFormat,
        },
        {
          title: "Как мы проектируем дизайн: что входит в процесс и почему это важно",
          url: "https://makediff.dev/blog/kak-my-proektiruem-dizajn-chto-vhodit-v-proczess-i-pochemu-eto-vazhno",
          date: "2025-11-10",
          imageUrl: MAKEDIFF_BLOG_IMAGE.designProcess,
        },
      ],
    },
    visible: true,
    order: 10,
    reviewStatus: "ready",
  },
  {
    id: "test-block-contacts",
    type: "contacts",
    title: "Связаться с нами",
    content: {
      email: "team@makediff.dev",
      telegram: "@make_diff",
      phone: "+7 901 078-92-93",
      max: "https://max.ru/u/f9LHodD0cOJfyaY261CqLdeBJWkTBrXZWNt8VR03SKvu-YN13dyobzdJuI4",
    },
    visible: true,
    order: 11,
    reviewStatus: "ready",
  },
];

export const testPublicProposal: Proposal = {
  id: TEST_PUBLIC_PROPOSAL_ID,
  dealId: undefined,
  title: "[Тест] Публичное КП — маркетплейс цифровых товаров",
  clientName: "",
  type: "design",
  status: "published",
  workFormat: "design_first",
  slug: TEST_PUBLIC_PROPOSAL_SLUG,
  totalCost: designTotalCost,
  totalDurationDays: designTotalDays,
  totalDurationWeeks: 3,
  blocks,
  stages: designStages,
  teamIds,
  caseIds: ["case-showchinese", "case-cryptolabs", "case-rumberg", "case-sk-group", "case-tia"],
  paymentScheduleId: "pay-1",
  paymentScheduleFormat: "fifty_fifty",
  workStartDate,
  responsible: "Пётр Шпис",
  createdAt: "2026-06-23T09:00:00",
  updatedAt: "2026-06-23T09:00:00",
  publishedAt: "2026-06-23T09:00:00",
  analytics: { views: 0, totalViewTimeSeconds: 0, pdfDownloaded: false, events: [] },
  wizardCompletedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
};
