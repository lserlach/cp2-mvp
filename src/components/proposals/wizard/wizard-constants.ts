import type { Icon } from "@phosphor-icons/react";
import type { BlockType, ProposalType, WorkFormat } from "@/types";
import {
  Code,
  SlidersHorizontal,
  Stack,
  ListBullets,
  CurrencyRub,
  UsersThree,
  Eye,
  RocketLaunch,
  PencilSimple,
  Article,
  PenNib,
} from "@phosphor-icons/react";

export interface WizardStepDef {
  id: number;
  title: string;
  description: string;
  icon: Icon;
  contentBlockType?: BlockType;
  skipInManual?: boolean;
  skipInAuto?: boolean;
  skipInTemplate?: boolean;
  templateTitle?: string;
  templateDescription?: string;
}

export const WIZARD_STEPS: WizardStepDef[] = [
  {
    id: 9,
    title: "Название",
    description: "Название и slug КП",
    templateTitle: "О шаблоне",
    templateDescription: "Название и описание шаблона",
    icon: PencilSimple,
  },
  {
    id: 3,
    title: "Тип и формат",
    description: "Шаблон из библиотеки",
    icon: SlidersHorizontal,
    skipInTemplate: true,
  },
  { id: 4, title: "Структура", description: "Разделы КП", templateDescription: "Порядок и включение разделов", icon: ListBullets },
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
