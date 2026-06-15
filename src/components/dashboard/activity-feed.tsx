"use client";

import { useDealsStore } from "@/stores/deals-store";
import { formatRelative } from "@/lib/format";

const typeLabels: Record<string, string> = {
  proposal_opened: "Клиент открыл КП",
  pdf_downloaded: "Клиент скачал PDF",
  transcript_added: "Добавлена транскрипция",
  draft_created: "Сформирован черновик КП",
  price_changed: "Изменена стоимость",
  amo_link_saved: "Ссылка записана в AmoCRM",
  ping_task_created: "Создана задача на пинг",
  proposal_published: "КП опубликовано",
};

export function ActivityFeed() {
  const activity = useDealsStore((s) => s.activity);

  return (
    <div className="app-panel">
      <div className="app-panel-header">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">Активность</h3>
      </div>
      <div className="p-4 space-y-4 max-h-[600px] overflow-y-auto">
        {activity.slice(0, 10).map((event) => (
          <div key={event.id} className="flex gap-3">
            <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--accent-blue)]" />
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {typeLabels[event.type] ?? event.title}
              </p>
              {event.description && (
                <p className="text-xs text-[var(--text-secondary)]">{event.description}</p>
              )}
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                {formatRelative(event.createdAt)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
