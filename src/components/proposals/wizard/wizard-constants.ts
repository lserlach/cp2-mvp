import type { Icon } from "@phosphor-icons/react";
import type { ProposalType, WorkFormat } from "@/types";
import {
  Briefcase,
  Code,
  Database,
  PenNib,
  Sparkle,
  SlidersHorizontal,
  Stack,
  ListBullets,
  CurrencyRub,
  UsersThree,
  Eye,
  RocketLaunch,
  PencilSimple,
  Article,
} from "@phosphor-icons/react";

export interface WizardStepDef {
  id: number;
  title: string;
  description: string;
  icon: Icon;
  skipInManual?: boolean;
  skipInAuto?: boolean;
  skipInTemplate?: boolean;
  skipWhenDealLinked?: boolean;
  /** Override title when mode is template */
  templateTitle?: string;
  templateDescription?: string;
}

export const WIZARD_STEPS: WizardStepDef[] = [
  { id: 0, title: "Сделка", description: "Выбор сделки", icon: Briefcase, skipInManual: true, skipInTemplate: true, skipWhenDealLinked: true },
  { id: 1, title: "Источники", description: "Звонки и переписка", icon: Database, skipInManual: true, skipInTemplate: true },
  { id: 2, title: "AI-анализ", description: "Сводка по сделке", icon: Sparkle, skipInManual: true, skipInTemplate: true },
  {
    id: 9,
    title: "Название",
    description: "Название и slug КП",
    templateTitle: "О шаблоне",
    templateDescription: "Название и описание шаблона",
    icon: PencilSimple,
    skipInAuto: true,
  },
  {
    id: 3,
    title: "Тип и формат",
    description: "Шаблон из библиотеки",
    icon: SlidersHorizontal,
    skipInTemplate: true,
  },
  { id: 4, title: "Структура", description: "Разделы КП", templateDescription: "Разделы и контент", icon: ListBullets },
  {
    id: 10,
    title: "Текстовое наполнение",
    description: "Блоки текстового описания",
    templateTitle: "Текстовое наполнение",
    templateDescription: "Блоки текстового описания",
    icon: Article,
  },
  { id: 5, title: "Этапы и стоимость", description: "Варианты, блоки и этапы", templateTitle: "Варианты и блоки", templateDescription: "Вариант → блоки → этапы", icon: CurrencyRub },
  { id: 6, title: "Дополнительно", description: "Команда, кейсы, оплата", icon: UsersThree },
  { id: 7, title: "Проверка", description: "Предпросмотр КП", templateDescription: "Предпросмотр шаблона", icon: Eye },
  {
    id: 8,
    title: "Публикация",
    description: "Чеклист и публикация",
    templateTitle: "Сохранение",
    templateDescription: "Сохранить шаблон в библиотеку",
    icon: RocketLaunch,
  },
];

export const PROPOSAL_TYPE_LABELS = {
  design: "Дизайн",
  development: "Разработка",
  design_development: "Дизайн + разработка",
  other: "Другое",
} as const;

export const PROPOSAL_TYPE_DESCRIPTIONS = {
  design: "Design-first: UX-макеты → UI-макеты → прототипы и ТЗ",
  development: "Разработка по готовым требованиям или ТЗ",
  design_development: "Полный цикл от дизайна до запуска продукта",
  other: "Полностью индивидуальное КП",
} as const;

export const PROPOSAL_TYPE_OPTIONS = [
  "design",
  "development",
  "design_development",
  "other",
] as const satisfies readonly ProposalType[];

export const PROPOSAL_TYPE_ICONS: Record<ProposalType, Icon> = {
  design: PenNib,
  development: Code,
  design_development: Stack,
  other: SlidersHorizontal,
};

export const WORK_FORMAT_LABELS = {
  design_first: "Design-first",
  standard: "Стандартный",
  exact_estimate: "Точная смета",
  approximate_dev_estimate: "Приблизительная смета на разработку",
  custom: "Индивидуальный / другой",
} as const;

/** Sub-formats shown only for design_development */
export const DESIGN_DEVELOPMENT_FORMATS = [
  "exact_estimate",
  "approximate_dev_estimate",
] as const satisfies readonly WorkFormat[];
