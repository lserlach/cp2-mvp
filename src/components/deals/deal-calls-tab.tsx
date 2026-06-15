"use client";

import { useMemo, useState } from "react";
import { ArrowSquareOut, DotsThree, PencilSimple, Phone, Play, Plus, Trash } from "@phosphor-icons/react";
import type { Call, Deal } from "@/types";
import { CALL_TYPE_LABELS } from "@/types";
import { useCallsStore } from "@/stores/calls-store";
import { useTasksStore } from "@/stores/tasks-store";
import { getCallDisplayTitle } from "@/lib/calls/call-display-title";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/shared/empty-state";
import { AddCallModal } from "@/components/calls/add-call-modal";
import { EditCallModal } from "@/components/calls/edit-call-modal";
import { CallAnalysisPanel } from "@/components/calls/call-analysis-panel";
import { DeleteCallDialog } from "@/components/calls/delete-call-dialog";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

interface DealCallsTabProps {
  deal: Deal;
}

export function DealCallsTab({ deal }: DealCallsTabProps) {
  const allCalls = useCallsStore((s) => s.calls);
  const tasks = useTasksStore((s) => s.tasks);
  const calls = useMemo(
    () => allCalls.filter((c) => c.dealId === deal.id).sort((a, b) => b.date.localeCompare(a.date)),
    [allCalls, deal.id]
  );
  const [addOpen, setAddOpen] = useState(false);
  const [selectedCallId, setSelectedCallId] = useState<string | null>(null);
  const [analysisTab, setAnalysisTab] = useState<"analysis" | "transcript">("analysis");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [editCall, setEditCall] = useState<Call | null>(null);

  const selectedCall = useMemo(() => {
    if (calls.length === 0) return null;
    const match = selectedCallId ? calls.find((c) => c.id === selectedCallId) : undefined;
    return match ?? calls[0];
  }, [calls, selectedCallId]);

  const handleCallDeleted = (id: string) => {
    setSelectedCallId((current) => (current === id ? null : current));
  };

  return (
    <div className="grid h-full min-h-0 gap-6 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
      <div className="flex min-h-0 flex-col gap-4 overflow-hidden">
        <div className="flex shrink-0 items-center justify-between">
          <h3 className="font-medium">Звонки по сделке ({calls.length})</h3>
          <Button size="icon-sm" aria-label="Добавить звонок" onClick={() => setAddOpen(true)}>
            <Plus size={16} />
          </Button>
        </div>

        {calls.length === 0 ? (
          <EmptyState
            icon={<Phone size={40} />}
            title="Нет звонков"
            description="Добавьте транскрипт или ссылку на созвон"
            action={
              <Button onClick={() => setAddOpen(true)}>
                <Plus size={16} className="mr-2" />
                Добавить звонок
              </Button>
            }
          />
        ) : (
          <div className="min-h-0 space-y-2 overflow-y-auto pr-1">
            {calls.map((call) => {
              const displayTitle = getCallDisplayTitle(call, tasks);
              return (
              <div
                key={call.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedCallId(call.id);
                  setAnalysisTab("analysis");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedCallId(call.id);
                    setAnalysisTab("analysis");
                  }
                }}
                className={cn(
                  "relative w-full cursor-pointer rounded-[var(--radius-card)] p-4 text-left transition-colors",
                  selectedCall?.id === call.id
                    ? "bg-[var(--accent-light)]"
                    : "bg-[var(--bg-surface)] hover:bg-[var(--base-blue)]"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 flex-1 font-medium text-sm">{displayTitle}</p>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      className={cn(buttonVariants({ variant: "ghost", size: "icon-xs" }), "shrink-0")}
                      aria-label={`Дополнительные действия: ${displayTitle}`}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <DotsThree size={16} weight="bold" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenuItem onClick={() => setEditCall(call)}>
                        <PencilSimple size={14} className="mr-2" />
                        Редактировать
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-[var(--error)] focus:text-[var(--error)]"
                        onClick={() => setDeleteTarget({ id: call.id, title: displayTitle })}
                      >
                        <Trash size={14} className="mr-2" />
                        Удалить
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{formatDateTime(call.date)}</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{CALL_TYPE_LABELS[call.type]}</p>
                <div className="mt-2 flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCallId(call.id);
                      setAnalysisTab("transcript");
                    }}
                  >
                    <ArrowSquareOut size={14} className="mr-1" />
                    Транскрипт
                  </Button>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (call.videoUrl) window.open(call.videoUrl, "_blank");
                    }}
                    disabled={!call.videoUrl}
                  >
                    <Play size={14} className="mr-1" />
                    Запись
                  </Button>
                </div>
              </div>
            );
            })}
          </div>
        )}

      </div>

      <div className="min-h-0 min-w-0 overflow-y-auto">
        {selectedCall ? (
          <CallAnalysisPanel
            call={selectedCall}
            activeTab={analysisTab}
            onActiveTabChange={setAnalysisTab}
          />
        ) : (
          <EmptyState
            title="Выберите звонок"
            description="Выберите звонок из списка для просмотра анализа"
          />
        )}
      </div>

      <AddCallModal open={addOpen} onOpenChange={setAddOpen} dealId={deal.id} defaultTitle={deal.projectName} />
      <EditCallModal call={editCall} onOpenChange={(open) => !open && setEditCall(null)} />
      <DeleteCallDialog
        target={deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onDeleted={handleCallDeleted}
      />
    </div>
  );
}
