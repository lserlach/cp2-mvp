export type DealStatus =
  | "primary_contact"
  | "not_lead"
  | "lead_qualification"
  | "drop_after_qualification"
  | "discussion"
  | "drop_after_discussion"
  | "call_scheduled"
  | "proposal_sent"
  | "negotiation"
  | "won"
  | "lost";

export type ProposalStatus = "draft" | "published";

export type ProposalType = "design" | "development" | "design_development" | "other";

export type WorkFormat =
  | "design_first"
  | "standard"
  | "exact_estimate"
  | "approximate_dev_estimate"
  | "custom";

export type MessageChannel = "telegram" | "max" | "whatsapp";

export type MessageKind = "chat" | "task_completed";

export type TaskType =
  | "prepare_proposal"
  | "review_proposal"
  | "ping_client"
  | "reply_message"
  | "call"
  | "process_transcript"
  | "seo_check"
  | "close_deal";

export type TaskCategory = "contact" | "call" | "proposal" | "closure";

export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type TaskStatus = "pending" | "in_progress" | "completed" | "cancelled";

export type CallType =
  | "project_discussion"
  | "proposal_presentation"
  | "final_call"
  | "other";

export type CallProcessingStatus = "pending" | "processing" | "processed";

export type ActivityType =
  | "proposal_opened"
  | "pdf_downloaded"
  | "transcript_added"
  | "draft_created"
  | "price_changed"
  | "amo_link_saved"
  | "ping_task_created"
  | "proposal_published"
  | "proposal_reopened";

export type FactBadge =
  | "confirmed"
  | "from_call"
  | "from_message"
  | "ai_assumption"
  | "needs_clarification";

export type BlockType =
  | "cover"
  | "heading"
  | "text"
  | "bullet-list"
  | "benefits"
  | "features"
  | "stages"
  | "result"
  | "pricing"
  | "payment"
  | "team"
  | "cases"
  | "guarantees"
  | "awards"
  | "why-us"
  | "included"
  | "special-offer"
  | "articles"
  | "contacts"
  | "cta"
  | "pdf-download"
  | "divider"
  | "custom";

export type SectionReviewStatus =
  | "ready"
  | "needs_review"
  | "missing_data"
  | "manually_edited";

export interface Deal {
  id: string;
  amoId: string;
  clientName: string;
  projectName: string;
  status: DealStatus;
  responsible: string;
  source: string;
  phone?: string;
  messenger?: string;
  budget?: number;
  budgetCalculated: boolean;
  proposalStatus?: ProposalStatus;
  proposalId?: string;
  proposalUrl?: string;
  lastContactAt: string;
  createdAt: string;
  /** When the lead passed qualification (counts toward monthly bonus) */
  qualifiedAt?: string;
  /** When the deal was successfully closed (status won) */
  closedAt?: string;
  nextStep?: string;
  nextTaskDue?: string;
  lastMessagePreview?: string;
  hasUnreadMessage: boolean;
  hasOverdueTask: boolean;
  amoUrl: string;
}

export interface Message {
  id: string;
  dealId: string;
  author: string;
  isClient: boolean;
  channel: MessageChannel;
  text: string;
  createdAt: string;
  read: boolean;
  attachment?: string;
  kind?: MessageKind;
  taskType?: TaskType;
  taskIsPreliminary?: boolean;
}

export interface CallAnalysis {
  summary: string;
  clientTasks: string[];
  functionality: string[];
  deadlines: string;
  budget: string;
  managerPrice: string;
  workFormat: string;
  designFirst: boolean;
  objections: string[];
  agreements: string[];
  nextStep: string;
  unansweredQuestions: string[];
  /** Short follow-up message sent to the client chat after processing */
  clientAgenda: string;
}

export interface Call {
  id: string;
  dealId: string;
  title: string;
  date: string;
  participants: string[];
  durationMinutes: number;
  type: CallType;
  /** Google Drive (or similar) link to the call recording */
  videoUrl: string;
  /** Notion page with the call transcript */
  notionUrl: string;
  /** Cached transcript text after fetch from Notion */
  notes?: string;
  processingStatus: CallProcessingStatus;
  analysis?: CallAnalysis;
  usedInProposal: boolean;
  /** Whether the client agenda was already posted to deal chat */
  agendaPosted?: boolean;
  /** Call-type task this record belongs to */
  taskId?: string;
}

export interface Task {
  id: string;
  dealId: string;
  type: TaskType;
  clientName: string;
  contactName?: string;
  projectName: string;
  title: string;
  dueDate: string;
  /** Used for timed call tasks on the calendar; defaults to 30 min */
  durationMinutes?: number;
  /** When true on call tasks, the slot is proposed but not yet confirmed by the client */
  isPreliminary?: boolean;
  responsible: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
}

export interface DealSummary {
  dealId: string;
  clientWants: string;
  projectType: string;
  mainFunctionality: string;
  workFormat: string;
  budgetHint: string;
  timelineHint: string;
  objections: string[];
  nextStep: string;
  updatedAt: string;
}

export interface MissingInfoItem {
  id: string;
  dealId: string;
  text: string;
  checked: boolean;
  hidden: boolean;
}

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  dealId?: string;
  proposalId?: string;
  title: string;
  description?: string;
  createdAt: string;
  read: boolean;
}

export interface ProposalStage {
  id: string;
  order: number;
  name: string;
  description: string;
  result: string;
  durationWeeks: number;
  durationDays?: number;
  cost: number;
  team: string[];
  dependsOnPrevious: boolean;
}

export type ProposalDiscountType = "percent" | "fixed";

export interface ProposalDiscount {
  type: ProposalDiscountType;
  value: number;
}

export interface ProposalBlock {
  id: string;
  type: BlockType;
  title: string;
  content: Record<string, unknown>;
  visible: boolean;
  order: number;
  reviewStatus?: SectionReviewStatus;
  originalContent?: Record<string, unknown>;
}

export interface ProposalAnalytics {
  views: number;
  firstOpenedAt?: string;
  lastOpenedAt?: string;
  totalViewTimeSeconds: number;
  pdfDownloaded: boolean;
  pdfDownloadedAt?: string;
  events: Array<{
    id: string;
    type: string;
    createdAt: string;
  }>;
}

export interface Proposal {
  id: string;
  dealId?: string;
  /** Direct link to AmoCRM deal/lead when not linked via dealId */
  amoUrl?: string;
  title: string;
  clientName: string;
  type: ProposalType;
  status: ProposalStatus;
  workFormat: WorkFormat;
  slug: string;
  subtotalCost?: number;
  discount?: ProposalDiscount | null;
  totalCost: number;
  totalDurationWeeks: number;
  totalDurationDays?: number;
  /** Whether stage/total costs are shown as exact or approximate in the proposal */
  stageCostPrecision?: "approximate" | "exact";
  blocks: ProposalBlock[];
  stages: ProposalStage[];
  /** Named pricing/timeline blocks, each with its own stages */
  stageBlocks?: Array<{
    id: string;
    name: string;
    description?: string;
    stages: ProposalStage[];
  }>;
  teamIds: string[];
  caseIds: string[];
  paymentScheduleId?: string;
  paymentScheduleFormat?: PaymentScheduleFormat;
  workStartDate?: string;
  responsible: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  analytics: ProposalAnalytics;
  wizardCompletedSteps: number[];
  analysisFacts?: AnalysisFact[];
}

export interface AnalysisFact {
  id: string;
  field: string;
  value: string;
  badge: FactBadge;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  /** Profile photo URL or base64 data URL after upload */
  photo?: string;
  description: string;
  /** Years of professional experience shown on public proposal cards */
  experienceYears?: number;
  stageTags: string[];
  active: boolean;
}

export interface LibraryStage {
  id: string;
  name: string;
  description: string;
  result: string;
  /** Duration in working days */
  durationDays: number;
  cost: number;
  costCalcMode?: "hourly" | "custom";
  hourlyRate?: number;
}

export type TextCpContentMode = "template" | "prompt";

export type TextCpSegmentType = "heading" | "paragraph" | "bullet-list" | "numbered-list";

export interface TextCpSegment {
  id: string;
  type: TextCpSegmentType;
  order: number;
  content: {
    text?: string;
    level?: 1 | 2 | 3;
    items?: string[];
  };
}

export interface TextCpStructureBlock {
  id: string;
  order: number;
  content: string;
}

export type PaymentScheduleFormat = "fifty_fifty" | "custom";

export interface TemplateSection {
  type: BlockType;
  title: string;
  enabled: boolean;
  order: number;
  contentBlockId?: string;
}

export interface TemplateVariant {
  id: string;
  name: string;
  description?: string;
  stageBlocks: Array<{
    id: string;
    name: string;
    description?: string;
    stages: Omit<ProposalStage, "id">[];
  }>;
  minCost: number;
  estimatedWeeks: number;
  /** @deprecated migrated into stageBlocks */
  stages?: Omit<ProposalStage, "id">[];
}

export interface ServiceTemplate {
  id: string;
  name: string;
  type: ProposalType;
  workFormat: WorkFormat;
  description: string;
  /** Phosphor icon id for template card (see template-icons.ts) */
  icon?: string;
  sections: TemplateSection[];
  stageIds: string[];
  /** @deprecated use variants */
  presetStages?: Omit<ProposalStage, "id">[];
  /** Mutually exclusive pricing packages (e.g. design 240 / 320 / 400) */
  variants?: TemplateVariant[];
  defaultVariantId?: string;
  /** @deprecated migrated into variants[].stageBlocks */
  stageBlocks?: Array<{
    id: string;
    name: string;
    description?: string;
    stages: Omit<ProposalStage, "id">[];
  }>;
  teamIds: string[];
  caseIds: string[];
  paymentScheduleId: string;
  /** Default payment format for CP created from this template */
  paymentScheduleFormat?: PaymentScheduleFormat;
  minCost: number;
  estimatedWeeks: number;
  /** Whether stage costs in proposals from this template are exact or approximate */
  stageCostPrecision?: "approximate" | "exact";
  /** How the text block is filled when creating a CP from this template */
  textCpContentMode?: TextCpContentMode;
  /** Structured blocks for the text CP section (headings, text, lists) */
  textCpBlocks?: TextCpStructureBlock[];
  /** @deprecated migrated into textCpBlocks */
  textCpBodyTemplate?: string;
  /** Prompt for AI generation of the text block */
  textCpGenerationPrompt?: string;
}

export interface PaymentScheduleItem {
  percent: number;
  moment: string;
  conditions: string;
}

export interface PaymentSchedule {
  id: string;
  name: string;
  description: string;
  items: PaymentScheduleItem[];
}

export interface CaseStudy {
  id: string;
  title: string;
  description: string;
  image?: string;
  type: string;
  industry?: string;
  url: string;
  tags: string[];
  /** Optional award badge shown on the case preview */
  awardRank?: string;
  awardSubtitle?: string;
}

export type AwardCardIcon = "lightning" | "rank";

export interface AwardCard {
  id: string;
  icon: AwardCardIcon;
  title: string;
  description: string;
  year?: number;
}

export type IncludedCardIcon = "code" | "chart" | "document" | "shield";

export interface IncludedCard {
  id: string;
  icon: IncludedCardIcon;
  title: string;
  description: string;
  /** Reference to a library media asset used as a custom icon */
  mediaId?: string;
  /** Denormalized image src for proposal snapshots and public pages */
  mediaSrc?: string;
}

export type ContactCardIcon = "email" | "telegram" | "phone" | "max" | "link";

export interface ContactCard {
  id: string;
  channel: string;
  icon: ContactCardIcon;
  value: string;
  mediaId?: string;
  mediaSrc?: string;
}

/** Shared image/icon stored in the library media section */
export interface LibraryMediaAsset {
  id: string;
  name: string;
  /** Image URL or base64 data URL */
  src: string;
  createdAt: string;
}

/** Reusable content piece stored in the library (icon cards, articles, etc.) */
export interface ContentCard {
  id: string;
  type: BlockType;
  name: string;
  description: string;
  payload: Record<string, unknown>;
}

/** Combo / template — a named set of cards or inline content for a section */
export interface ContentBlock {
  id: string;
  name: string;
  type: BlockType;
  description: string;
  /** Ordered card ids for card-based block types; team combos use employee ids, case combos use case ids */
  cardIds?: string[];
  defaultContent: Record<string, unknown>;
}

export interface CompanySettings {
  name: string;
  email: string;
  telegram: string;
  max: string;
  website: string;
  warrantyPeriod: string;
  defaultSignature: string;
  proposalContacts: string;
}

export interface ProposalSettings {
  domain: string;
  defaultSlug: string;
  defaultTemplateId: string;
  defaultPaymentScheduleId: string;
  defaultContacts: string;
  autoCreatePdf: boolean;
  createSeoTask: boolean;
}

export interface NotionIntegrationSettings {
  enabled: boolean;
  workspaceUrl: string;
}

export interface AIChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Array<{ label: string; href: string }>;
  createdAt: string;
}

export interface AssistantChat {
  id: string;
  title: string;
  messages: AIChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface ReplyGoal {
  id: string;
  label: string;
}

export const DEAL_STATUS_LABELS: Record<DealStatus, string> = {
  primary_contact: "Первичный контакт",
  not_lead: "Не лид",
  lead_qualification: "Квалификация лида",
  drop_after_qualification: "Слив после квалификации",
  discussion: "Обсуждение проекта",
  drop_after_discussion: "Слив после обсуждения проекта",
  call_scheduled: "Созвон зафиксирован",
  proposal_sent: "КП отправлено",
  negotiation: "Согласование",
  won: "Успешно реализовано",
  lost: "Закрыто и не реализовано",
};

/** Kanban column order (AmoCRM funnel) */
export const DEAL_FUNNEL_ORDER: DealStatus[] = [
  "primary_contact",
  "not_lead",
  "lead_qualification",
  "drop_after_qualification",
  "discussion",
  "drop_after_discussion",
  "call_scheduled",
  "proposal_sent",
  "negotiation",
  "won",
  "lost",
];

export const PROPOSAL_STATUS_LABELS: Record<ProposalStatus, string> = {
  draft: "Черновик",
  published: "Опубликовано",
};

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  prepare_proposal: "Подготовить КП",
  review_proposal: "Проверить КП",
  ping_client: "Пингануть клиента",
  reply_message: "Ответить на сообщение",
  process_transcript: "Обработать транскрипт",
  call: "Звонок",
  seo_check: "SEO-проверка",
  close_deal: "Закрытие сделки",
};

export const TASK_CATEGORY_LABELS: Record<TaskCategory, string> = {
  contact: "Связаться",
  call: "Звонок",
  proposal: "КП",
  closure: "Закрытие",
};

export const TASK_CATEGORY_QUICK_TAGS: Record<TaskCategory, string[]> = {
  contact: ["пингануть", "оживить"],
  call: ["обсуждение проекта", "презентация кп"],
  proposal: ["сделать кп", "поправить кп"],
  closure: ["направить договор", "получить оплату"],
};

export const TASK_CATEGORIES: TaskCategory[] = ["contact", "call", "proposal", "closure"];

export const TASK_AMO_CATEGORY: Record<
  TaskType,
  { prefix: string; actionLabel: string }
> = {
  prepare_proposal: { prefix: "КП", actionLabel: "Сделать КП" },
  review_proposal: { prefix: "КП", actionLabel: "Проверить КП" },
  ping_client: { prefix: "Связаться", actionLabel: "Пингануть" },
  reply_message: { prefix: "Связаться", actionLabel: "Ответить" },
  process_transcript: { prefix: "Звонок", actionLabel: "Обработать транскрипт" },
  call: { prefix: "Звонок", actionLabel: "Созвон" },
  seo_check: { prefix: "КП", actionLabel: "SEO-проверка" },
  close_deal: { prefix: "Закрытие", actionLabel: "Закрыть сделку" },
};

export function taskCategoryToType(category: TaskCategory): TaskType {
  switch (category) {
    case "contact":
      return "ping_client";
    case "call":
      return "call";
    case "proposal":
      return "prepare_proposal";
    case "closure":
      return "close_deal";
  }
}

export function normalizeTask(task: Task): Task {
  if ((task.type as string) === "preliminary_call") {
    return {
      ...task,
      type: "call",
      isPreliminary: task.isPreliminary ?? true,
      title: task.title.replace(/^Звонок предварительный:\s*/i, ""),
    };
  }
  return task;
}

export function isScheduledCallTask(type: TaskType): boolean {
  return type === "call";
}

export function taskTypeToCategory(type: TaskType): TaskCategory {
  switch (type) {
    case "ping_client":
    case "reply_message":
      return "contact";
    case "call":
    case "process_transcript":
      return "call";
    case "prepare_proposal":
    case "review_proposal":
    case "seo_check":
      return "proposal";
    case "close_deal":
      return "closure";
  }
}

export function formatTaskCategoryLabel(type: TaskType): string {
  const category = TASK_AMO_CATEGORY[type];
  return `${category.prefix}: ${category.actionLabel}`;
}

export function formatTaskLabel(
  type: TaskType,
  title: string,
  options?: { isPreliminary?: boolean }
): string {
  const prefix = TASK_CATEGORY_LABELS[taskTypeToCategory(type)];
  if (type === "call" && options?.isPreliminary) {
    return `${prefix}: ${title}`;
  }
  return `${prefix}: ${title}`;
}

export const CALL_TYPE_LABELS: Record<CallType, string> = {
  project_discussion: "Обсуждение проекта",
  proposal_presentation: "Презентация КП",
  final_call: "Финальный звонок",
  other: "Другое",
};

export const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  cover: "Обложка",
  heading: "Заголовок",
  text: "Текст",
  "bullet-list": "Маркированный список",
  benefits: "Преимущества",
  features: "Возможности",
  stages: "Этапы",
  result: "Результат",
  pricing: "Стоимость",
  payment: "Оплата",
  team: "Команда",
  cases: "Кейсы",
  guarantees: "Гарантии",
  awards: "Награды и достижения",
  "why-us": "Почему мы",
  included: "Что входит",
  "special-offer": "Подарок / спец. предложение",
  articles: "Наши статьи",
  contacts: "Контакты",
  cta: "Призыв к действию",
  "pdf-download": "Скачать PDF",
  divider: "Разделитель",
  custom: "Пользовательский",
};

export const FACT_BADGE_LABELS: Record<FactBadge, string> = {
  confirmed: "Подтверждено",
  from_call: "Найдено в звонке",
  from_message: "Найдено в переписке",
  ai_assumption: "Предположение AI",
  needs_clarification: "Нужно уточнить",
};

export const REPLY_GOALS: ReplyGoal[] = [
  { id: "answer", label: "Ответить на вопрос" },
  { id: "clarify", label: "Уточнить требования" },
  { id: "meeting", label: "Назначить созвон" },
  { id: "objection", label: "Обработать возражение" },
  { id: "send_proposal", label: "Отправить КП" },
  { id: "remind", label: "Напомнить о себе" },
  { id: "ping_proposal", label: "Пингануть после КП" },
  { id: "price", label: "Сообщить стоимость" },
  { id: "next_step", label: "Согласовать следующий шаг" },
];

export const DEFAULT_SECTIONS: Array<{ type: BlockType; title: string }> = [
  { type: "cover", title: "Обложка" },
  { type: "text", title: "Текстовое описание КП" },
  { type: "awards", title: "Награды и достижения" },
  { type: "team", title: "Команда для вашего проекта" },
  { type: "pricing", title: "Стоимость и сроки" },
  { type: "payment", title: "График оплаты" },
  { type: "special-offer", title: "Подарок / спец. предложение" },
  { type: "why-us", title: "Почему MakeDifference" },
  { type: "included", title: "Включено в стоимость проекта" },
  { type: "cases", title: "Релевантные кейсы" },
  { type: "articles", title: "Наши статьи" },
  { type: "contacts", title: "Контакты" },
];

export const REQUIRED_BLOCK_TYPES: BlockType[] = ["cover", "text", "pricing"];

export function isRequiredBlockType(type: BlockType | string): boolean {
  return REQUIRED_BLOCK_TYPES.includes(type as BlockType);
}

export type WizardSection = {
  id: string;
  type: string;
  title: string;
  enabled: boolean;
  order: number;
};

export function normalizeWizardSections(sections: WizardSection[]): WizardSection[] {
  return sections.map((s) => ({
    ...s,
    enabled: isRequiredBlockType(s.type) ? true : s.enabled,
  }));
}
