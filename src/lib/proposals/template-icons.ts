import type { Icon } from "@phosphor-icons/react";
import {
  Browser,
  ChartLine,
  Code,
  Cube,
  DeviceMobile,
  Globe,
  Lightning,
  PaintBrush,
  Palette,
  PenNib,
  RocketLaunch,
  SlidersHorizontal,
  Sparkle,
  Stack,
  Target,
  Wrench,
} from "@phosphor-icons/react";

export const DEFAULT_TEMPLATE_ICON = "Stack" as const;

export type TemplateIconId =
  | "Stack"
  | "PenNib"
  | "Code"
  | "SlidersHorizontal"
  | "PaintBrush"
  | "Palette"
  | "DeviceMobile"
  | "Browser"
  | "Globe"
  | "RocketLaunch"
  | "Sparkle"
  | "Lightning"
  | "Target"
  | "Cube"
  | "Wrench"
  | "ChartLine";

export const TEMPLATE_ICON_OPTIONS: { id: TemplateIconId; label: string; Icon: Icon }[] = [
  { id: "Stack", label: "Стек", Icon: Stack },
  { id: "PenNib", label: "Дизайн", Icon: PenNib },
  { id: "Code", label: "Код", Icon: Code },
  { id: "PaintBrush", label: "Кисть", Icon: PaintBrush },
  { id: "Palette", label: "Палитра", Icon: Palette },
  { id: "DeviceMobile", label: "Мобайл", Icon: DeviceMobile },
  { id: "Browser", label: "Веб", Icon: Browser },
  { id: "Globe", label: "Глобус", Icon: Globe },
  { id: "RocketLaunch", label: "Запуск", Icon: RocketLaunch },
  { id: "Sparkle", label: "AI", Icon: Sparkle },
  { id: "Lightning", label: "Быстро", Icon: Lightning },
  { id: "Target", label: "Цель", Icon: Target },
  { id: "Cube", label: "Продукт", Icon: Cube },
  { id: "Wrench", label: "Сервис", Icon: Wrench },
  { id: "ChartLine", label: "Аналитика", Icon: ChartLine },
  { id: "SlidersHorizontal", label: "Настройка", Icon: SlidersHorizontal },
];

const iconMap: Record<TemplateIconId, Icon> = Object.fromEntries(
  TEMPLATE_ICON_OPTIONS.map((option) => [option.id, option.Icon])
) as Record<TemplateIconId, Icon>;

export function resolveTemplateIconId(icon?: string): TemplateIconId {
  if (icon && icon in iconMap) {
    return icon as TemplateIconId;
  }
  return DEFAULT_TEMPLATE_ICON;
}

export function getTemplateIcon(icon?: string): Icon {
  return iconMap[resolveTemplateIconId(icon)];
}
