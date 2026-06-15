import type { ActivityType } from "@/types";

export interface ActivitySection {
  id: string;
  title: string;
  types: ActivityType[];
}

export const ACTIVITY_SECTIONS: ActivitySection[] = [
  {
    id: "proposals",
    title: "Коммерческие предложения",
    types: [
      "proposal_opened",
      "pdf_downloaded",
      "draft_created",
      "price_changed",
      "proposal_published",
      "proposal_reopened",
    ],
  },
  {
    id: "calls",
    title: "Звонки и материалы",
    types: ["transcript_added"],
  },
  {
    id: "tasks",
    title: "Задачи",
    types: ["ping_task_created"],
  },
  {
    id: "amo",
    title: "AmoCRM",
    types: ["amo_link_saved"],
  },
];

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  proposal_opened: "Клиент открыл КП",
  pdf_downloaded: "Скачан PDF",
  transcript_added: "Новая транскрипция",
  draft_created: "Черновик КП",
  price_changed: "Изменена стоимость",
  amo_link_saved: "Ссылка в AmoCRM",
  ping_task_created: "Задача на пинг",
  proposal_published: "КП опубликовано",
  proposal_reopened: "КП открыто повторно",
};

export function getActivitySectionId(type: ActivityType): string {
  return ACTIVITY_SECTIONS.find((s) => s.types.includes(type))?.id ?? "other";
}
