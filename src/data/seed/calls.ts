import type { Call, CallAnalysis } from "@/types";
import { generateClientAgenda } from "@/lib/calls/client-agenda";

const DEMO_VIDEO_URL = "https://drive.google.com/file/d/demo-call-recording/view";

const DEMO_NOTION_SUMMARY = `### Действия и следующие шаги

- [ ] @Пётр Шпис подготовить и отправить КП с детальной разбивкой по этапам до 14 июня
- [ ] Следующий созвон после получения и обсуждения КП
- [ ] Согласовать состав личного кабинета с IT-отделом клиента

### Обзор проекта

- Клиент — B2B-производитель «ТехноПром», работает с 200–300 корпоративными клиентами
- Цель: личный кабинет для заказов, документов и статусов поставок с интеграцией в 1С
- Клиент заинтересован в design-first формате: сначала UX/UI и прототипы, затем разработка

### Функционал и требования

- Личный кабинет с авторизацией для B2B-клиентов
- Раздел заказов со статусами и историей
- Скачивание актов сверки и документов
- Интеграция с 1С для синхронизации данных
- Уведомления о смене статусов
- Админ-панель для менеджеров клиента

### Возражения и риски

- Беспокоят сроки интеграции с 1С
- Нужно согласование с IT-отделом клиента

### Методология разработки

- Design-first: черно-белые макеты → цветные макеты → кликабельный прототип
- Неограниченное количество правок на этапе дизайна

### Стоимость и сроки

- Бюджет клиента: 3–4 млн рублей
- Оценка менеджера: 3.2–3.8 млн рублей
- Сроки: запуск к концу Q3 2025 (октябрь)

### Открытые вопросы

- Точный состав разделов личного кабинета
- Готов ли фирменный стиль
- Конкретная дата запуска`;

const demoAnalysisBase: Omit<CallAnalysis, "clientAgenda"> = {
  summary: DEMO_NOTION_SUMMARY,
  clientTasks: [
    "Автоматизировать работу с 200–300 B2B-клиентами",
    "Дать клиентам доступ к заказам и документам онлайн",
    "Интегрировать с 1С для синхронизации данных",
  ],
  functionality: [
    "Личный кабинет с авторизацией",
    "Раздел заказов со статусами",
    "Скачивание актов сверки и документов",
    "Интеграция с 1С",
    "Уведомления о статусах",
    "Админ-панель для менеджеров",
  ],
  deadlines: "Запуск к концу Q3 2025 (октябрь)",
  budget: "3–4 млн рублей",
  managerPrice: "3.2–3.8 млн рублей",
  workFormat: "Design-first: сначала UX/UI и прототипы, затем разработка",
  designFirst: true,
  objections: [
    "Беспокоят сроки интеграции с 1С",
    "Нужно согласование с IT-отделом клиента",
  ],
  agreements: [
    "Design-first формат работы",
    "КП с разбивкой по этапам до 14 июня",
    "Следующий созвон после получения КП",
  ],
  nextStep: "Подготовить и отправить КП с детальной разбивкой по этапам",
  unansweredQuestions: [
    "Точный состав разделов личного кабинета",
    "Готов ли фирменный стиль",
    "Конкретная дата запуска",
  ],
};

function withAgenda(
  call: Pick<Call, "title" | "videoUrl">,
  analysis: Omit<CallAnalysis, "clientAgenda">
): CallAnalysis {
  return {
    ...analysis,
    clientAgenda: generateClientAgenda(
      {
        id: "",
        dealId: "",
        date: "",
        participants: [],
        durationMinutes: 0,
        type: "project_discussion",
        notionUrl: "",
        processingStatus: "pending",
        usedInProposal: false,
        videoUrl: call.videoUrl,
        title: call.title,
      },
      { ...analysis, clientAgenda: "" }
    ),
  };
}

const demoAnalysis = withAgenda(
  { title: "Первичное обсуждение личного кабинета", videoUrl: DEMO_VIDEO_URL },
  demoAnalysisBase
);

export const seedCalls: Call[] = [
  {
    id: "call-demo-1",
    dealId: "deal-demo-full",
    title: "Первичное обсуждение личного кабинета",
    date: "2025-05-31T15:00:00",
    participants: ["Пётр Шпис", "Алексей Иванов", "Марина (маркетинг)"],
    durationMinutes: 45,
    type: "project_discussion",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-technoprom-1",
    notes: [
      "Добрый день! Обсуждаем личный кабинет для TechnoProm. Клиент заинтересован в design-first подходе.",
      "Зафиксировали требования к ЛК и интеграции с 1С. Следующий шаг — подготовить КП с этапами.",
    ].join("\n\n"),
    processingStatus: "processed",
    analysis: demoAnalysis,
    usedInProposal: true,
    agendaPosted: true,
  },
  {
    id: "call-demo-2",
    dealId: "deal-demo-full",
    title: "Уточнение требований и интеграций",
    date: "2025-06-06T14:00:00",
    participants: ["Пётр Шпис", "Алексей Иванов", "IT-директор клиента"],
    durationMinutes: 35,
    type: "project_discussion",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-technoprom-2",
    processingStatus: "processed",
    analysis: withAgenda(
      { title: "Уточнение требований и интеграций", videoUrl: DEMO_VIDEO_URL },
      {
        ...demoAnalysisBase,
        summary: "Уточнили интеграцию с 1С, состав документов, роли пользователей.",
        unansweredQuestions: [
          "Окончательный состав личного кабинета",
          "Наличие готового фирменного стиля",
          "Желаемая дата запуска",
        ],
      }
    ),
    usedInProposal: true,
    agendaPosted: true,
  },
  {
    id: "call-3",
    dealId: "deal-2",
    title: "Презентация концепции сайта клиники",
    date: "2025-05-20T11:00:00",
    participants: ["Пётр Шпис", "Мария Петрова"],
    durationMinutes: 50,
    type: "proposal_presentation",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-med-1",
    processingStatus: "processed",
    analysis: withAgenda(
      { title: "Презентация концепции сайта клиники", videoUrl: DEMO_VIDEO_URL },
      {
        summary: "Обсудили структуру сайта клиники, онлайн-запись, личный кабинет пациента.",
        clientTasks: ["Современный сайт с онлайн-записью"],
        functionality: ["Онлайн-запись", "Каталог услуг", "Личный кабинет"],
        deadlines: "3 месяца",
        budget: "2.5–3 млн",
        managerPrice: "2.8 млн",
        workFormat: "Полный цикл",
        designFirst: false,
        objections: [],
        agreements: ["КП до конца мая"],
        nextStep: "Отправить КП",
        unansweredQuestions: [],
      }
    ),
    usedInProposal: true,
    agendaPosted: true,
  },
  {
    id: "call-4",
    dealId: "deal-3",
    title: "Обсуждение FinFlow MVP",
    date: "2025-06-03T16:00:00",
    participants: ["Анна Козлова", "Дмитрий Волков"],
    durationMinutes: 40,
    type: "project_discussion",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-finflow-1",
    processingStatus: "pending",
    usedInProposal: false,
  },
  {
    id: "call-5",
    dealId: "deal-4",
    title: "Обсуждение Mini App",
    date: "2025-06-01T12:00:00",
    participants: ["Пётр Шпис", "Игорь Лебедев"],
    durationMinutes: 30,
    type: "proposal_presentation",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-sokolov-1",
    processingStatus: "processed",
    analysis: withAgenda(
      { title: "Обсуждение Mini App", videoUrl: DEMO_VIDEO_URL },
      {
        summary: "Клиент хочет снизить стоимость, убрав этап аналитики.",
        clientTasks: ["Mini App для доставки"],
        functionality: ["Каталог", "Корзина", "Оплата", "Трекинг"],
        deadlines: "2 месяца",
        budget: "1.3–1.5 млн",
        managerPrice: "1.5 млн",
        workFormat: "Разработка по готовому дизайну",
        designFirst: false,
        objections: ["Стоимость выше ожиданий"],
        agreements: ["Пересмотр состава этапов"],
        nextStep: "Подготовить альтернативное КП",
        unansweredQuestions: ["Есть ли готовый дизайн"],
      }
    ),
    usedInProposal: false,
    agendaPosted: true,
  },
  {
    id: "call-6",
    dealId: "deal-5",
    taskId: "task-20",
    title: "Знакомство с проектом АгроТех",
    date: "2025-06-04T10:00:00",
    participants: ["Анна Козлова", "Елена Новикова"],
    durationMinutes: 25,
    type: "project_discussion",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-agrotech-1",
    processingStatus: "pending",
    usedInProposal: false,
  },
  {
    id: "call-7",
    dealId: "deal-6",
    title: "Бриф по UX/UI дизайну",
    date: "2025-05-28T14:00:00",
    participants: ["Пётр Шпис", "Олег Морозов"],
    durationMinutes: 55,
    type: "proposal_presentation",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-ecom-1",
    processingStatus: "processed",
    usedInProposal: true,
  },
  {
    id: "call-8",
    dealId: "deal-8",
    title: "Тендерное обсуждение портала",
    date: "2025-04-15T11:00:00",
    participants: ["Пётр Шпис", "Комиссия заказчика"],
    durationMinutes: 60,
    type: "proposal_presentation",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-stroy-1",
    processingStatus: "processed",
    usedInProposal: true,
  },
  {
    id: "call-9",
    dealId: "deal-2",
    title: "Презентация КП",
    date: "2025-06-11T11:00:00",
    participants: ["Пётр Шпис", "Елена (МедСервис)"],
    durationMinutes: 45,
    type: "proposal_presentation",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-med-2",
    processingStatus: "pending",
    usedInProposal: false,
  },
  {
    id: "call-10",
    dealId: "deal-demo-full",
    title: "Согласование этапов с IT",
    date: "2025-06-11T14:00:00",
    participants: ["Пётр Шпис", "Алексей Иванов", "IT-директор"],
    durationMinutes: 60,
    type: "project_discussion",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-technoprom-3",
    processingStatus: "pending",
    usedInProposal: false,
  },
  {
    id: "call-11",
    dealId: "deal-demo-full",
    title: "Финальные вопросы по КП",
    date: "2025-06-11T16:30:00",
    participants: ["Пётр Шпис", "Алексей Иванов"],
    durationMinutes: 30,
    type: "final_call",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-technoprom-4",
    processingStatus: "pending",
    usedInProposal: false,
  },
  {
    id: "call-12",
    dealId: "deal-3",
    taskId: "task-19",
    title: "Демо MVP FinFlow",
    date: "2025-06-12T11:00:00",
    participants: ["Анна Козлова", "Maxim B"],
    durationMinutes: 40,
    type: "project_discussion",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-finflow-2",
    processingStatus: "pending",
    usedInProposal: false,
  },
  {
    id: "call-13",
    dealId: "deal-6",
    title: "Согласование макетов",
    date: "2025-06-12T15:00:00",
    participants: ["Пётр Шпис", "Марина (ЭкоМаркет)"],
    durationMinutes: 50,
    type: "project_discussion",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-ecom-2",
    processingStatus: "pending",
    usedInProposal: false,
  },
  {
    id: "call-14",
    dealId: "deal-5",
    taskId: "task-21",
    title: "Созвон по MVP",
    date: "2025-06-13T10:00:00",
    participants: ["Анна Козлова", "Сергей (АгроТех)"],
    durationMinutes: 35,
    type: "final_call",
    videoUrl: DEMO_VIDEO_URL,
    notionUrl: "https://notion.so/makediff/call-agrotech-2",
    processingStatus: "pending",
    usedInProposal: false,
  },
];
