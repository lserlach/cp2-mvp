export const AI_STATUS_MESSAGES = [
  "Изучаем переписку",
  "Проверяем звонки",
  "Находим договорённости",
  "Формируем структуру",
  "Рассчитываем этапы",
  "Подбираем кейсы",
  "Готовим ответ",
] as const;

export const CLIENT_REPLY_TEMPLATES = {
  short: {
    answer: (ctx: ReplyContext) =>
      `${ctx.greeting}\n\nЗадача понятна — ${ctx.projectBrief}. Мы можем помочь в формате ${ctx.workFormat}. ${ctx.nextStep}\n\n${ctx.question}`,
    clarify: (ctx: ReplyContext) =>
      `${ctx.greeting}\n\nЧтобы подготовить точное КП, уточню: ${ctx.question}`,
    meeting: (ctx: ReplyContext) =>
      `${ctx.greeting}\n\nПредлагаю созвониться на 30 минут — обсудим детали. Удобно ${ctx.suggestedTime ?? "в среду в 15:00"}?`,
    price: (ctx: ReplyContext) =>
      `${ctx.greeting}\n\nПо нашим расчётам ориентир — ${ctx.budget}. Детальную разбивку по этапам пришлю в КП. ${ctx.question}`,
    default: (ctx: ReplyContext) =>
      `${ctx.greeting}\n\n${ctx.acknowledgment}\n\n${ctx.nextStep}\n\n${ctx.question}`,
  },
  standard: {
    answer: (ctx: ReplyContext) =>
      `${ctx.greeting}\n\n${ctx.acknowledgment}\n\n${ctx.projectBrief} — мы регулярно работаем с подобными задачами. Предлагаем формат ${ctx.workFormat}.\n\n${ctx.nextStep}\n\n${ctx.question}`,
    clarify: (ctx: ReplyContext) =>
      `${ctx.greeting}\n\nЧтобы КП было максимально точным, хотим уточнить несколько моментов:\n\n${ctx.clarifications ?? "• Состав функционала\n• Сроки запуска\n• Наличие готового дизайна"}\n\n${ctx.question}`,
    meeting: (ctx: ReplyContext) =>
      `${ctx.greeting}\n\n${ctx.acknowledgment}\n\nПредлагаю короткий созвон на 30–40 минут — обсудим состав проекта и формат работы. Удобно ${ctx.suggestedTime ?? "в среду в 15:00"}? Пришлю ссылку на Zoom.`,
    send_proposal: (ctx: ReplyContext) =>
      `${ctx.greeting}\n\nКП готово — в нём разбивка по этапам, сроки и стоимость. Ссылка: ${ctx.proposalUrl ?? "будет в следующем сообщении"}.\n\nЕсли будут вопросы — с радостью обсудим на созвоне.`,
    default: (ctx: ReplyContext) =>
      `${ctx.greeting}\n\n${ctx.acknowledgment}\n\n${ctx.projectBrief}\n\n${ctx.nextStep}\n\n${ctx.question}`,
  },
  detailed: {
    answer: (ctx: ReplyContext) =>
      `${ctx.greeting}\n\n${ctx.acknowledgment}\n\n${ctx.projectBrief}\n\nМы можем помочь в формате ${ctx.workFormat}. На созвоне обсуждали ориентир ${ctx.budget} и срок ${ctx.timeline}.\n\n${ctx.nextStep}\n\n${ctx.question}`,
    default: (ctx: ReplyContext) =>
      `${ctx.greeting}\n\n${ctx.acknowledgment}\n\n${ctx.projectBrief}\n\nФормат работы: ${ctx.workFormat}.\nБюджет: ${ctx.budget}.\nСроки: ${ctx.timeline}.\n\n${ctx.nextStep}\n\n${ctx.question}`,
  },
};

export interface ReplyContext {
  greeting: string;
  acknowledgment: string;
  projectBrief: string;
  workFormat: string;
  budget: string;
  timeline: string;
  nextStep: string;
  question: string;
  clarifications?: string;
  suggestedTime?: string;
  proposalUrl?: string;
}

export function buildReplyContext(data: {
  clientName?: string;
  projectName?: string;
  workFormat?: string;
  budgetHint?: string;
  timelineHint?: string;
  nextStep?: string;
  proposalUrl?: string;
}): ReplyContext {
  const name = data.clientName?.split(" ")[0] ?? "коллега";
  return {
    greeting: `${name}, добрый день!`,
    acknowledgment: "Задача понятна, спасибо за детали.",
    projectBrief: data.projectName ?? "Ваш проект",
    workFormat: data.workFormat ?? "design-first",
    budget: data.budgetHint ?? "будет указан в КП",
    timeline: data.timelineHint ?? "обсудим на созвоне",
    nextStep: data.nextStep ?? "Подготовим КП с разбивкой по этапам.",
    question: "Подскажите, когда Вам будет удобно обсудить детали?",
    proposalUrl: data.proposalUrl,
  };
}
