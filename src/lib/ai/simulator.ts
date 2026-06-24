import type {
  Call,
  CallAnalysis,
  DealSummary,
  AnalysisFact,
  ProposalStage,
  BlockType,
} from "@/types";
import { useDealsStore } from "@/stores/deals-store";
import { useCallsStore } from "@/stores/calls-store";
import { useProposalsStore } from "@/stores/proposals-store";
import { buildReplyContext, CLIENT_REPLY_TEMPLATES, AI_STATUS_MESSAGES } from "./templates";
import { generateId } from "@/lib/store-utils";
import { getDefaultIncludedBlockContent } from "@/lib/proposals/included-content";
import { getDefaultWhyUsBlockContent } from "@/lib/proposals/why-us-content";
import { getDefaultAwardsBlockContent } from "@/lib/proposals/awards-content";
import { getDefaultSpecialOfferBlockContent } from "@/lib/proposals/special-offer-content";
import { UNSPLASH } from "@/data/seed/unsplash-images";
import { generateClientAgenda } from "@/lib/calls/client-agenda";
import { buildNotionStyleSummary } from "@/lib/calls/notion-summary";
import { branding } from "@/config/branding";
import { getPublicProposalUrl } from "@/lib/proposal-url";

export { AI_STATUS_MESSAGES };

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    if (signal) {
      signal.addEventListener("abort", () => {
        clearTimeout(t);
        reject(new DOMException("Aborted", "AbortError"));
      });
    }
  });
}

export async function runWithStatuses(
  onStatus: (status: string) => void,
  signal?: AbortSignal,
  duration = 1500
): Promise<void> {
  const stepMs = duration / AI_STATUS_MESSAGES.length;
  for (const status of AI_STATUS_MESSAGES) {
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    onStatus(status);
    await delay(stepMs, signal);
  }
}

export function analyzeDeal(dealId: string): DealSummary {
  const deal = useDealsStore.getState().getDeal(dealId);
  const calls = useCallsStore.getState().getCallsByDeal(dealId);
  const processed = calls.find((c) => c.analysis);

  if (processed?.analysis) {
    const a = processed.analysis;
    return {
      dealId,
      clientWants: a.clientTasks.join("; "),
      projectType: deal?.projectName ?? "Проект",
      mainFunctionality: a.functionality.join(", "),
      workFormat: a.workFormat,
      budgetHint: a.managerPrice || a.budget,
      timelineHint: a.deadlines,
      objections: a.objections,
      nextStep: a.nextStep,
      updatedAt: new Date().toISOString(),
    };
  }

  return {
    dealId,
    clientWants: deal?.lastMessagePreview ?? "Требуется уточнение",
    projectType: deal?.projectName ?? "",
    mainFunctionality: "Будет определено после анализа",
    workFormat: "Design-first",
    budgetHint: deal?.budget ? `${deal.budget} ₽` : "Не рассчитан",
    timelineHint: "Требуется уточнение",
    objections: [],
    nextStep: deal?.nextStep ?? "Связаться с клиентом",
    updatedAt: new Date().toISOString(),
  };
}

export function fetchSimulatedTranscript(call: Call): string {
  if (call.notes?.trim()) return call.notes.trim();

  const deal = useDealsStore.getState().getDeal(call.dealId);
  const project = deal?.projectName ?? "проект";

  const paragraphs = [
    `Добрый день! Начинаем обсуждение проекта «${project}». Спасибо, что нашли время.`,
    `Расскажите, какие задачи хотите закрыть в первую очередь. Нужен современный продукт с личным кабинетом и интеграциями.`,
    `Мы обычно работаем design-first: сначала UX/UI и прототипы, потом разработка. Звучит правильно — важны понятные этапы и прозрачный бюджет.`,
    `Зафиксируем ключевые требования, сроки и формат работы, затем подготовим КП. Да, пришлите коммерческое предложение с этапами и сроками.`,
    `Открытые вопросы: точный состав функционала и желаемая дата запуска. Согласовано, вернусь с уточнениями по функционалу на этой неделе.`,
  ];

  return paragraphs.join("\n\n");
}

function buildAnalysisFromTranscript(call: Call, dealName: string): Omit<CallAnalysis, "clientAgenda"> {
  const base: Omit<CallAnalysis, "clientAgenda"> = {
    summary: "",
    clientTasks: ["Автоматизировать бизнес-процессы", "Получить современный digital-продукт"],
    functionality: ["Личный кабинет", "Интеграции", "Уведомления"],
    deadlines: "3–5 месяцев",
    budget: "2.5–4 млн рублей",
    managerPrice: "3.2–3.8 млн рублей",
    workFormat: "Design-first: сначала UX/UI и прототипы, затем разработка",
    designFirst: true,
    objections: ["Сроки", "Стоимость интеграций"],
    agreements: ["Подготовить КП с этапами"],
    nextStep: "Подготовить и отправить КП",
    unansweredQuestions: ["Состав функционала", "Дата запуска"],
  };

  const assignee =
    call.participants.find((name) => name.includes(branding.user.name.split(" ")[0])) ??
    branding.user.name;

  base.clientTasks = [
    `Клиент — проект «${dealName}», обсуждали ключевые требования и формат работы`,
    ...base.clientTasks,
  ];

  base.summary = buildNotionStyleSummary(base, { assignee });
  return base;
}

export function analyzeCall(callId: string): CallAnalysis {
  const call = useCallsStore.getState().getCall(callId);
  const deal = call ? useDealsStore.getState().getDeal(call.dealId) : undefined;
  const dealName = deal?.projectName ?? "проект";

  if (!call) {
    const fallback: CallAnalysis = {
      summary: `Обсудили проект «${dealName}»: ключевые требования и формат работы.`,
      clientTasks: [],
      functionality: [],
      deadlines: "—",
      budget: "—",
      managerPrice: "—",
      workFormat: "—",
      designFirst: false,
      objections: [],
      agreements: [],
      nextStep: "—",
      unansweredQuestions: [],
      clientAgenda: "",
    };
    return fallback;
  }

  const base = buildAnalysisFromTranscript(call, dealName);
  const clientAgenda = generateClientAgenda(call, { ...base, clientAgenda: "" });

  return { ...base, clientAgenda };
}

export function generateAnalysisFacts(dealId: string): AnalysisFact[] {
  const summary = analyzeDeal(dealId);
  return [
    { id: generateId("fact"), field: "О проекте", value: summary.projectType, badge: "from_call" },
    { id: generateId("fact"), field: "Цель клиента", value: summary.clientWants, badge: "from_message" },
    { id: generateId("fact"), field: "Функционал", value: summary.mainFunctionality, badge: "from_call" },
    { id: generateId("fact"), field: "Сроки", value: summary.timelineHint, badge: "from_call" },
    { id: generateId("fact"), field: "Бюджет", value: summary.budgetHint, badge: "from_call" },
    { id: generateId("fact"), field: "Формат работы", value: summary.workFormat, badge: "confirmed" },
    { id: generateId("fact"), field: "Ограничения", value: "Интеграция с внешними системами", badge: "ai_assumption" },
    { id: generateId("fact"), field: "Недостающие данные", value: "Состав ЛК, фирменный стиль", badge: "needs_clarification" },
  ];
}

export function generateStages(dealId: string, totalCost?: number): ProposalStage[] {
  const cost = totalCost ?? 3500000;
  const stages: ProposalStage[] = [
    {
      id: generateId("ps"),
      order: 0,
      name: "Аналитика и UX",
      description: "Исследование и прототипирование",
      result: "Прототип и требования",
      durationWeeks: 4,
      durationDays: 20,
      cost: Math.round(cost * 0.2),
      team: ["Стрельченко Софья", "Подгорный Никита"],
      dependsOnPrevious: false,
    },
    {
      id: generateId("ps"),
      order: 1,
      name: "UI-дизайн",
      description: "Визуальный дизайн",
      result: "Figma-макеты",
      durationWeeks: 4,
      durationDays: 20,
      cost: Math.round(cost * 0.18),
      team: ["Стрельченко Софья"],
      dependsOnPrevious: true,
    },
    {
      id: generateId("ps"),
      order: 2,
      name: "Разработка",
      description: "Frontend, Backend, интеграции",
      result: "Рабочий продукт",
      durationWeeks: 8,
      durationDays: 40,
      cost: Math.round(cost * 0.48),
      team: ["Антон Зыков", "Залюбовин Павел"],
      dependsOnPrevious: true,
    },
    {
      id: generateId("ps"),
      order: 3,
      name: "Тестирование и запуск",
      description: "QA и деплой",
      result: "Запущенный продукт",
      durationWeeks: 2,
      durationDays: 10,
      cost: Math.round(cost * 0.1),
      team: ["Игорь Нестеров"],
      dependsOnPrevious: true,
    },
  ];
  return stages;
}

export function distributeCost(stages: ProposalStage[], totalCost: number, totalWeeks: number): ProposalStage[] {
  const costRatio = totalCost / (stages.reduce((s, st) => s + st.cost, 0) || 1);
  const weekRatio = totalWeeks / (stages.reduce((s, st) => s + st.durationWeeks, 0) || 1);
  return stages.map((st) => ({
    ...st,
    cost: Math.round(st.cost * costRatio),
    durationWeeks: Math.max(1, Math.round(st.durationWeeks * weekRatio)),
  }));
}

export function generateBlockContent(
  blockType: BlockType,
  dealId: string,
  action?: string
): string | Record<string, unknown> {
  const summary = analyzeDeal(dealId);
  const deal = useDealsStore.getState().getDeal(dealId);

  if (blockType === "text") {
    let text = `Проект «${deal?.projectName}» — ${summary.clientWants}. Мы предлагаем ${summary.workFormat}.`;
    if (action === "shorter") text = text.split(".")[0] + ".";
    if (action === "longer") text += `\n\nОсновной функционал: ${summary.mainFunctionality}.`;
    return { text };
  }

  if (blockType === "features") {
    return { items: summary.mainFunctionality.split(", ").filter(Boolean) };
  }

  if (blockType === "why-us") {
    return getDefaultWhyUsBlockContent();
  }

  if (blockType === "awards") {
    return getDefaultAwardsBlockContent();
  }

  if (blockType === "included") {
    return getDefaultIncludedBlockContent();
  }

  if (blockType === "special-offer") {
    return getDefaultSpecialOfferBlockContent();
  }

  if (blockType === "articles") {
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
      ],
    };
  }

  return { text: summary.clientWants };
}

export function generateClientReply(params: {
  dealId: string;
  goal: string;
  length: "short" | "standard" | "detailed";
  messageText?: string;
}): string {
  const deal = useDealsStore.getState().getDeal(params.dealId);
  const summary = useDealsStore.getState().getDealSummary(params.dealId) ?? analyzeDeal(params.dealId);
  const proposal = useProposalsStore.getState().getProposalByDeal(params.dealId);

  const ctx = buildReplyContext({
    clientName: deal?.clientName,
    projectName: deal?.projectName,
    workFormat: summary.workFormat,
    budgetHint: summary.budgetHint,
    timelineHint: summary.timelineHint,
    nextStep: summary.nextStep,
    proposalUrl: proposal ? getPublicProposalUrl(proposal.slug) : undefined,
  });

  const templates = CLIENT_REPLY_TEMPLATES[params.length];
  const goalKey = params.goal as keyof typeof templates;
  const fn = templates[goalKey] ?? templates.default;
  return fn(ctx);
}

export function reviseClientReply(params: {
  dealId: string;
  currentText: string;
  instruction: string;
}): string {
  const instruction = params.instruction.trim();
  if (!instruction) return params.currentText;

  const summary = analyzeDeal(params.dealId);
  const lower = instruction.toLowerCase();
  const paragraphs = params.currentText.split("\n\n").filter(Boolean);
  const greeting = paragraphs[0] ?? "";
  const closing = paragraphs[paragraphs.length - 1] ?? "";
  const body = paragraphs.slice(1, -1).join("\n\n");

  if (/(короч|кратк|сократ)/.test(lower)) {
    return [greeting, closing].filter(Boolean).join("\n\n");
  }

  if (/(формаль|официаль|делов)/.test(lower)) {
    return params.currentText
      .replace(/,\s*добрый день!/gi, "!")
      .replace(/Привет/gi, "Здравствуйте")
      .replace(/\bты\b/gi, "Вы")
      .replace(/\bтебе\b/gi, "Вам");
  }

  if (/(дружелюб|тепл|мягк)/.test(lower)) {
    return params.currentText
      .replace(/Здравствуйте/gi, "Привет")
      .replace(/^(\S+),/m, "$1, добрый день!");
  }

  if (/(срок|дедлайн|времен)/.test(lower)) {
    return `${greeting}\n\n${body}\n\nПо срокам ориентируемся на ${summary.timelineHint}.\n\n${closing}`;
  }

  if (/(цен|бюджет|стоим|дорог)/.test(lower)) {
    return `${greeting}\n\n${body}\n\nПо бюджету наш ориентир — ${summary.budgetHint}.\n\n${closing}`;
  }

  if (/(кп|коммерческ|предложен)/.test(lower)) {
    const proposal = useProposalsStore.getState().getProposalByDeal(params.dealId);
    const url = proposal
      ? getPublicProposalUrl(proposal.slug)
      : "пришлю ссылку отдельным сообщением";
    return `${greeting}\n\n${body}\n\nКП готово — ссылка: ${url}.\n\n${closing}`;
  }

  const refinedBody = body
    ? `${body}\n\n${instruction.charAt(0).toUpperCase()}${instruction.slice(1)}.`
    : instruction.charAt(0).toUpperCase() + instruction.slice(1) + ".";
  return [greeting, refinedBody, closing].filter(Boolean).join("\n\n");
}

export function reviseClientAgenda(params: {
  analysis: CallAnalysis;
  currentText: string;
  instruction: string;
}): string {
  const instruction = params.instruction.trim();
  if (!instruction) return params.currentText;

  const { analysis } = params;
  const lower = instruction.toLowerCase();
  const paragraphs = params.currentText.split("\n\n").filter(Boolean);
  const greeting = paragraphs[0] ?? "";
  const body = paragraphs.slice(1).join("\n\n");

  if (/(короч|кратк|сократ)/.test(lower)) {
    const lines = [
      greeting,
      analysis.nextStep ? `Следующий шаг: ${analysis.nextStep}` : "",
      analysis.agreements.length > 0
        ? `Договорились:\n${analysis.agreements.map((item) => `• ${item}`).join("\n")}`
        : "",
    ].filter(Boolean);
    return lines.join("\n\n");
  }

  if (/(формаль|официаль|делов)/.test(lower)) {
    return params.currentText
      .replace(/,\s*добрый день!/gi, "!")
      .replace(/Привет/gi, "Здравствуйте");
  }

  if (/(дружелюб|тепл|мягк)/.test(lower)) {
    return params.currentText.replace(/Здравствуйте/gi, "Привет");
  }

  if (/(срок|дедлайн|времен)/.test(lower)) {
    return `${greeting}\n\n${body}\n\nПо срокам ориентируемся на ${analysis.deadlines}.`.trim();
  }

  if (/(цен|бюджет|стоим|дорог)/.test(lower)) {
    const cost = analysis.managerPrice || analysis.budget;
    return `${greeting}\n\n${body}\n\nПо бюджету наш ориентир — ${cost}.`.trim();
  }

  if (/(запись|видео|ссылк)/.test(lower) && params.currentText.includes("Запись созвона")) {
    return params.currentText;
  }

  const addition = `${instruction.charAt(0).toUpperCase()}${instruction.slice(1)}${/[.!?]$/.test(instruction) ? "" : "."}`;
  return body ? `${greeting}\n\n${body}\n\n${addition}` : `${greeting}\n\n${addition}`;
}

export function answerDealQuestion(
  dealId: string,
  question: string
): { text: string; sources: Array<{ label: string; href: string }> } {
  const summary = useDealsStore.getState().getDealSummary(dealId) ?? analyzeDeal(dealId);
  const calls = useCallsStore.getState().getCallsByDeal(dealId);
  const deal = useDealsStore.getState().getDeal(dealId);
  const proposal = useProposalsStore.getState().getProposalByDeal(dealId);

  const q = question.toLowerCase();
  const sources: Array<{ label: string; href: string }> = [];

  if (q.includes("стоимост") || q.includes("цен") || q.includes("бюджет")) {
    if (calls[0]) sources.push({ label: `Звонок от ${calls[0].date.slice(0, 10)}`, href: `/deals/${dealId}?tab=calls` });
    return {
      text: `На созвоне озвучивали ориентир: ${summary.budgetHint}. Точная разбивка будет в КП.`,
      sources,
    };
  }

  if (q.includes("срок")) {
    if (calls[0]) sources.push({ label: `Звонок от ${calls[0].date.slice(0, 10)}`, href: `/deals/${dealId}?tab=calls` });
    return { text: `Обсуждали срок: ${summary.timelineHint}.`, sources };
  }

  if (q.includes("формат")) {
    return {
      text: `Предложенный формат: ${summary.workFormat}.`,
      sources: [{ label: "AI-сводка", href: `/deals/${dealId}?tab=overview` }],
    };
  }

  if (q.includes("обещали") || q.includes("отправить")) {
    return {
      text: `Следующий шаг: ${summary.nextStep}.`,
      sources: [{ label: "Переписка", href: `/deals/${dealId}?tab=messages` }],
    };
  }

  if (q.includes("пинг") || q.includes("когда")) {
    return {
      text: `Рекомендуем пинг ${deal?.nextTaskDue ? "до " + deal.nextTaskDue.slice(0, 10) : "через 3–5 дней после КП"}.`,
      sources: [],
    };
  }

  if (proposal) {
    sources.push({ label: "Черновик КП", href: `/proposals/${proposal.id}/edit` });
  }

  return {
    text: `По проекту «${deal?.projectName}»: ${summary.clientWants}. ${summary.nextStep}`,
    sources,
  };
}

function findDealInText(text: string, deals: ReturnType<typeof useDealsStore.getState>["deals"]) {
  const normalized = text.toLowerCase();
  return deals.find(
    (deal) =>
      normalized.includes(deal.projectName.toLowerCase()) ||
      normalized.includes(deal.clientName.toLowerCase())
  );
}

function resolveDealFromHistory(
  history: Array<{ role: string; content: string; sources?: Array<{ href: string }> }>,
  deals: ReturnType<typeof useDealsStore.getState>["deals"]
) {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const message = history[i];
    const fromText = findDealInText(message.content, deals);
    if (fromText) return fromText;

    const dealSource = message.sources?.find((source) => source.href.includes("/deals/"));
    if (dealSource) {
      const dealId = dealSource.href.match(/\/deals\/([^/?]+)/)?.[1];
      const deal = deals.find((item) => item.id === dealId);
      if (deal) return deal;
    }
  }

  return undefined;
}

export function answerProjectQuestion(
  question: string,
  history: Array<{ role: string; content: string; sources?: Array<{ label: string; href: string }> }> = []
): { text: string; sources: Array<{ label: string; href: string }> } {
  const deals = useDealsStore.getState().deals;
  const allMessages = useDealsStore.getState().messages;
  const allCalls = useCallsStore.getState().calls;
  const proposals = useProposalsStore.getState().proposals;
  const q = question.toLowerCase();
  const sources: Array<{ label: string; href: string }> = [];

  const activeDeals = deals.filter((deal) => deal.status !== "won" && deal.status !== "lost");
  const unreadDeals = activeDeals.filter((deal) => deal.hasUnreadMessage);
  const dealsWithoutRecentContact = activeDeals.filter((deal) => {
    const lastContact = new Date(deal.lastContactAt).getTime();
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return lastContact < weekAgo;
  });

  const matchedDeal = findDealInText(question, deals) ?? resolveDealFromHistory(history, deals);
  if (matchedDeal) {
    return answerDealQuestion(matchedDeal.id, question);
  }

  if (
    q.includes("сколько") &&
    (q.includes("сдел") || q.includes("лид") || q.includes("актив") || q.includes("ворон"))
  ) {
    sources.push({ label: "Все сделки", href: "/deals" });
    return {
      text: `Сейчас в воронке ${activeDeals.length} активных сделок из ${deals.length} всего. Непрочитанных сообщений: ${unreadDeals.length}. Звонков в базе: ${allCalls.length}, КП: ${proposals.length}.`,
      sources,
    };
  }

  if (
    q.includes("ответ") ||
    q.includes("написать") ||
    q.includes("пинг") ||
    q.includes("непрочит")
  ) {
    if (unreadDeals.length === 0) {
      return {
        text: "Непрочитанных сообщений от клиентов нет. Можно сфокусироваться на сделках без контакта больше недели.",
        sources: [{ label: "Сделки", href: "/deals" }],
      };
    }

    unreadDeals.slice(0, 5).forEach((deal) => {
      sources.push({ label: deal.projectName, href: `/deals/${deal.id}?tab=messages` });
    });

    const lines = unreadDeals
      .slice(0, 5)
      .map((deal) => `• ${deal.projectName} (${deal.clientName}) — «${(deal.lastMessagePreview ?? "Нет сообщения").slice(0, 80)}…»`)
      .join("\n");

    return {
      text: `Нужно ответить ${unreadDeals.length} клиентам:\n${lines}`,
      sources,
    };
  }

  if (q.includes("без контакта") || q.includes("давно") || q.includes("забыли")) {
    if (dealsWithoutRecentContact.length === 0) {
      return {
        text: "По всем активным сделкам был контакт за последнюю неделю.",
        sources: [{ label: "Сделки", href: "/deals" }],
      };
    }

    dealsWithoutRecentContact.slice(0, 5).forEach((deal) => {
      sources.push({ label: deal.projectName, href: `/deals/${deal.id}` });
    });

    const lines = dealsWithoutRecentContact
      .slice(0, 5)
      .map((deal) => `• ${deal.projectName} — последний контакт ${deal.lastContactAt.slice(0, 10)}`)
      .join("\n");

    return {
      text: `${dealsWithoutRecentContact.length} сделок без контакта больше недели:\n${lines}`,
      sources,
    };
  }

  if (q.includes("бюджет") || q.includes("стоимост") || q.includes("цен")) {
    activeDeals.slice(0, 6).forEach((deal) => {
      sources.push({ label: deal.projectName, href: `/deals/${deal.id}?tab=overview` });
    });

    const lines = activeDeals
      .slice(0, 6)
      .map((deal) => {
        const summary = useDealsStore.getState().getDealSummary(deal.id) ?? analyzeDeal(deal.id);
        return `• ${deal.projectName}: ${summary.budgetHint}`;
      })
      .join("\n");

    return {
      text: `Бюджеты по активным сделкам:\n${lines}`,
      sources,
    };
  }

  if (q.includes("срок") || q.includes("дедлайн")) {
    activeDeals.slice(0, 6).forEach((deal) => {
      sources.push({ label: deal.projectName, href: `/deals/${deal.id}?tab=overview` });
    });

    const lines = activeDeals
      .slice(0, 6)
      .map((deal) => {
        const summary = useDealsStore.getState().getDealSummary(deal.id) ?? analyzeDeal(deal.id);
        return `• ${deal.projectName}: ${summary.timelineHint}`;
      })
      .join("\n");

    return {
      text: `Сроки по активным сделкам:\n${lines}`,
      sources,
    };
  }

  if (q.includes("переписк") || q.includes("сообщен")) {
    const recentMessages = [...allMessages]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5);

    recentMessages.forEach((message) => {
      const deal = deals.find((item) => item.id === message.dealId);
      if (deal) {
        sources.push({ label: deal.projectName, href: `/deals/${deal.id}?tab=messages` });
      }
    });

    const lines = recentMessages
      .map((message) => {
        const deal = deals.find((item) => item.id === message.dealId);
        const author = message.isClient ? deal?.clientName : "менеджер";
        return `• ${deal?.projectName ?? "Сделка"} — ${author}: ${message.text.slice(0, 70)}…`;
      })
      .join("\n");

    return {
      text: `Последние сообщения по проекту:\n${lines}`,
      sources,
    };
  }

  if (q.includes("звон") || q.includes("созвон")) {
    const recentCalls = [...allCalls]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);

    recentCalls.forEach((call) => {
      sources.push({ label: call.title, href: `/deals/${call.dealId}?tab=calls` });
    });

    const lines = recentCalls
      .map((call) => {
        const deal = deals.find((item) => item.id === call.dealId);
        return `• ${deal?.projectName ?? "Сделка"} — ${call.title} (${call.date.slice(0, 10)})`;
      })
      .join("\n");

    return {
      text: `Последние звонки:\n${lines}`,
      sources,
    };
  }

  if (q.includes("кп") || q.includes("предложен")) {
    proposals.slice(0, 5).forEach((proposal) => {
      sources.push({ label: proposal.title, href: `/proposals/${proposal.id}/edit` });
    });

    const lines = proposals
      .slice(0, 5)
      .map((proposal) => {
        const deal = deals.find((item) => item.id === proposal.dealId);
        return `• ${deal?.projectName ?? "Сделка"} — ${proposal.title}`;
      })
      .join("\n");

    return {
      text: proposals.length
        ? `Коммерческие предложения в проекте:\n${lines}`
        : "В проекте пока нет черновиков КП.",
      sources,
    };
  }

  sources.push({ label: "Сделки", href: "/deals" });
  if (unreadDeals[0]) {
    sources.push({
      label: unreadDeals[0].projectName,
      href: `/deals/${unreadDeals[0].id}?tab=messages`,
    });
  }

  const topDeals = activeDeals
    .slice(0, 4)
    .map((deal) => {
      const summary = useDealsStore.getState().getDealSummary(deal.id) ?? analyzeDeal(deal.id);
      return `• ${deal.projectName}: ${summary.nextStep}`;
    })
    .join("\n");

  return {
    text: `По всему проекту сейчас ${activeDeals.length} активных сделок, ${unreadDeals.length} ждут ответа, ${allMessages.length} сообщений и ${allCalls.length} звонков в контексте.\n\nБлижайшие шаги:\n${topDeals}\n\nУточните сделку или тему — учту переписку, звонки и КП.`,
    sources,
  };
}
