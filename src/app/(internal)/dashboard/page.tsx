"use client";

import { useDealsStore } from "@/stores/deals-store";
import { useTasksStore } from "@/stores/tasks-store";
import { TasksPanel } from "@/components/dashboard/tasks-panel";
import { ActiveDealsKanban } from "@/components/dashboard/active-deals-kanban";
import { AssistantBonusPanel } from "@/components/dashboard/assistant-bonus-panel";
import { DashboardQuickActions } from "@/components/dashboard/dashboard-quick-actions";
import { branding } from "@/config/branding";

export default function DashboardPage() {
  const deals = useDealsStore((s) => s.deals);
  const tasks = useTasksStore((s) => s.tasks);

  return (
    <div className="space-y-8">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <h2 className="text-2xl font-medium tracking-tight text-[var(--text-primary)]">
            Добрый день, {branding.user.name.split(" ")[0]}
          </h2>
          <DashboardQuickActions />
        </div>
      </div>

      <AssistantBonusPanel deals={deals} />

      <TasksPanel tasks={tasks} />

      <ActiveDealsKanban deals={deals} />
    </div>
  );
}
