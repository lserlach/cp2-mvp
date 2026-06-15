import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Task } from "@/types";
import { normalizeTask } from "@/types";
import { seedTasks } from "@/data/seed";
import { STORAGE_KEYS, generateId } from "@/lib/store-utils";
import { syncDealTaskSummary, formatTaskCompletedMessage, getDealReplyChannel } from "@/lib/deal-tasks";
import { buildScheduleIso, type TaskScheduleValue } from "@/lib/task-schedule";
import { useDealsStore } from "@/stores/deals-store";

function normalizeTasks(tasks: Task[]): Task[] {
  return tasks.map(normalizeTask);
}

interface TasksState {
  tasks: Task[];
  getTask: (id: string) => Task | undefined;
  getTasksByDeal: (dealId: string) => Task[];
  completeTask: (id: string) => void;
  updateTaskSchedule: (id: string, schedule: TaskScheduleValue) => void;
  updateTaskPreliminary: (id: string, isPreliminary: boolean) => void;
  updateTask: (id: string, data: Partial<Task>) => void;
  createTask: (task: Omit<Task, "id" | "createdAt">) => void;
  reset: () => void;
}

export const useTasksStore = create<TasksState>()(
  persist(
    (set, get) => ({
      tasks: normalizeTasks(seedTasks),
      getTask: (id) => {
        const task = get().tasks.find((t) => t.id === id);
        return task ? normalizeTask(task) : undefined;
      },
      getTasksByDeal: (dealId) =>
        get()
          .tasks.filter((t) => t.dealId === dealId)
          .map(normalizeTask),
      completeTask: (id) => {
        const task = get().getTask(id);
        if (!task || task.status === "completed") return;

        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, status: "completed" as const } : t)),
        }));

        syncDealTaskSummary(task.dealId);
        useDealsStore.getState().addMessage({
          dealId: task.dealId,
          author: task.responsible,
          isClient: false,
          channel: getDealReplyChannel(task.dealId),
          text: formatTaskCompletedMessage(task),
          createdAt: new Date().toISOString(),
          read: true,
          kind: "task_completed",
          taskType: task.type,
          taskIsPreliminary: task.isPreliminary,
        });
      },
      updateTaskSchedule: (id, schedule) => {
        const task = get().getTask(id);
        if (!task) return;

        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  dueDate: buildScheduleIso(schedule),
                  durationMinutes: schedule.allDay ? undefined : schedule.durationMinutes,
                }
              : t
          ),
        }));
        syncDealTaskSummary(task.dealId);
      },
      updateTaskPreliminary: (id, isPreliminary) => {
        const task = get().getTask(id);
        if (!task || task.type !== "call") return;

        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, isPreliminary } : t)),
        }));
        syncDealTaskSummary(task.dealId);
      },
      updateTask: (id, data) => {
        const task = get().getTask(id);
        if (!task) return;

        set((s) => ({
          tasks: s.tasks.map((item) => (item.id === id ? normalizeTask({ ...item, ...data }) : item)),
        }));
        syncDealTaskSummary(task.dealId);
      },
      createTask: (task) => {
        set((s) => ({
          tasks: [
            { ...task, id: generateId("task"), createdAt: new Date().toISOString() },
            ...s.tasks,
          ],
        }));
        syncDealTaskSummary(task.dealId);
      },
      reset: () => set({ tasks: normalizeTasks(seedTasks) }),
    }),
    {
      name: STORAGE_KEYS.tasks,
      skipHydration: true,
      merge: (persisted, current) => {
        const state = persisted as TasksState | undefined;
        if (!state?.tasks) return current;
        return { ...current, ...state, tasks: normalizeTasks(state.tasks) };
      },
    }
  )
);
