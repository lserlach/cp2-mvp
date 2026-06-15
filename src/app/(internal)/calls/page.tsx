"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Phone, Play, Plus, Sparkle, Trash } from "@phosphor-icons/react";
import type { CallProcessingStatus } from "@/types";
import { CALL_TYPE_LABELS } from "@/types";
import { useCallsStore } from "@/stores/calls-store";
import { useDealsStore } from "@/stores/deals-store";
import { StatCard } from "@/components/shared/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { AddCallModal } from "@/components/calls/add-call-modal";
import { CallAnalysisPanel } from "@/components/calls/call-analysis-panel";
import { DeleteCallDialog } from "@/components/calls/delete-call-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDealOptionLabel, getDealSearchText } from "@/lib/deal-display";
import { formatDateTime, formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function CallsPage() {
  const calls = useCallsStore((s) => s.calls);
  const deals = useDealsStore((s) => s.deals);
  const getDeal = useDealsStore((s) => s.getDeal);

  const [search, setSearch] = useState("");
  const [dealFilter, setDealFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedCallId, setSelectedCallId] = useState<string | null>(calls[0]?.id ?? null);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);

  const filtered = useMemo(() => {
    return calls
      .filter((call) => {
        const deal = getDeal(call.dealId);
        if (search && !`${call.title} ${deal ? getDealSearchText(deal) : ""}`.toLowerCase().includes(search.toLowerCase())) {
          return false;
        }
        if (dealFilter !== "all" && call.dealId !== dealFilter) return false;
        if (typeFilter !== "all" && call.type !== typeFilter) return false;
        if (statusFilter !== "all" && call.processingStatus !== statusFilter) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [calls, search, dealFilter, typeFilter, statusFilter, getDeal]);

  const selectedCall = filtered.find((c) => c.id === selectedCallId) ?? filtered[0] ?? null;

  const stats = useMemo(() => {
    const total = calls.length;
    const processed = calls.filter((c) => c.processingStatus === "processed").length;
    const pending = calls.filter((c) => c.processingStatus === "pending").length;
    const totalMinutes = calls.reduce((sum, c) => sum + c.durationMinutes, 0);
    return { total, processed, pending, totalMinutes };
  }, [calls]);

  const statusLabel: Record<CallProcessingStatus, string> = {
    pending: "Ожидает",
    processing: "Обработка",
    processed: "Обработан",
  };

  const handleCallDeleted = (id: string) => {
    if (selectedCallId !== id) return;
    const remaining = filtered.filter((call) => call.id !== id);
    setSelectedCallId(remaining[0]?.id ?? null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Звонки</h1>
          <p className="text-sm text-[var(--text-secondary)]">Все созвоны по сделкам с AI-анализом</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus size={16} className="mr-2" />
          Добавить звонок
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard value={stats.total} label="Всего звонков" icon={<Phone size={24} />} />
        <StatCard value={stats.processed} label="Проанализировано" icon={<Sparkle size={24} />} />
        <StatCard value={stats.pending} label="Ожидают анализа" />
        <StatCard value={formatDuration(stats.totalMinutes)} label="Общая длительность" />
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="Поиск..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select value={dealFilter} onValueChange={(v) => v && setDealFilter(v)}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Сделка" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все сделки</SelectItem>
            {deals.map((d) => (
              <SelectItem key={d.id} value={d.id}>{formatDealOptionLabel(d)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={(v) => v && setTypeFilter(v)}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Тип" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все типы</SelectItem>
            {Object.entries(CALL_TYPE_LABELS).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Статус" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все статусы</SelectItem>
            <SelectItem value="pending">Ожидает</SelectItem>
            <SelectItem value="processing">Обработка</SelectItem>
            <SelectItem value="processed">Обработан</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<Phone size={40} />}
              title="Звонки не найдены"
              description="Измените фильтры или добавьте новый созвон"
            />
          ) : (
            <div className="app-panel overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Название</TableHead>
                    <TableHead>Сделка</TableHead>
                    <TableHead>Дата</TableHead>
                    <TableHead>Длительность</TableHead>
                    <TableHead>Статус</TableHead>
                    <TableHead className="w-[120px]">Действия</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((call) => {
                    const deal = getDeal(call.dealId);
                    return (
                      <TableRow
                        key={call.id}
                        className={cn(
                          "cursor-pointer hover:bg-[var(--accent-light)]/70",
                          selectedCall?.id === call.id && "bg-[var(--accent-light)]"
                        )}
                        onClick={() => setSelectedCallId(call.id)}
                      >
                        <TableCell className="font-medium text-sm">{call.title}</TableCell>
                        <TableCell className="text-sm">
                          <Link
                            href={`/deals/${call.dealId}?tab=calls`}
                            className="hover:text-[var(--accent-blue)]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="block font-medium text-[var(--accent-blue)]">
                              {deal?.projectName ?? "—"}
                            </span>
                            {deal?.clientName && (
                              <span className="block text-xs text-[var(--text-secondary)]">
                                {deal.clientName}
                              </span>
                            )}
                          </Link>
                        </TableCell>
                        <TableCell className="text-sm">{formatDateTime(call.date)}</TableCell>
                        <TableCell className="text-sm">{formatDuration(call.durationMinutes)}</TableCell>
                        <TableCell className="text-sm">{statusLabel[call.processingStatus]}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              aria-label={`Запись: ${call.title}`}
                              disabled={!call.videoUrl}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (call.videoUrl) window.open(call.videoUrl, "_blank");
                              }}
                            >
                              <Play size={16} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 text-[var(--error)] hover:text-[var(--error)]"
                              aria-label={`Удалить: ${call.title}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteTarget({ id: call.id, title: call.title });
                              }}
                            >
                              <Trash size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          {selectedCall ? (
            <CallAnalysisPanel call={selectedCall} />
          ) : (
            <EmptyState title="Выберите звонок" description="Кликните на строку в таблице" />
          )}
        </div>
      </div>

      <AddCallModal
        open={addOpen}
        onOpenChange={setAddOpen}
        dealId={deals[0]?.id || ""}
        onAdded={() => {}}
      />
      <DeleteCallDialog
        target={deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onDeleted={handleCallDeleted}
      />
    </div>
  );
}
