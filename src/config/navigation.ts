export const mainNavigation = [
  { href: "/proposals", label: "Коммерческие предложения", iconName: "FileText" as const },
  { href: "/library", label: "Библиотека", iconName: "Books" as const },
  { href: "/settings", label: "Настройки", iconName: "Gear" as const },
];

export const routeTitles: Record<string, string> = {
  "/proposals": "Коммерческие предложения",
  "/proposals/new": "Создание КП",
  "/library": "Библиотека",
  "/library/employees": "Библиотека",
  "/library/stages": "Библиотека",
  "/library/templates": "Библиотека",
  "/library/payments": "Библиотека",
  "/library/cases": "Библиотека",
  "/library/blocks": "Библиотека",
  "/settings": "Настройки",
};
