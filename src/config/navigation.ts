export const mainNavigation = [
  { href: "/dashboard", label: "Главная", iconName: "House" as const },
  { href: "/deals", label: "Сделки", iconName: "Briefcase" as const },
  { href: "/proposals", label: "Коммерческие предложения", iconName: "FileText" as const },
  { href: "/library", label: "Библиотека", iconName: "Books" as const },
  { href: "/settings", label: "Настройки", iconName: "Gear" as const },
];

export const routeTitles: Record<string, string> = {
  "/dashboard": "Главная",
  "/deals": "Сделки",
  "/proposals": "Коммерческие предложения",
  "/proposals/new": "Создание КП",
  "/library": "Библиотека",
  "/settings": "Настройки",
};
