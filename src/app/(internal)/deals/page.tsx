"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowsClockwise, MagnifyingGlass } from "@phosphor-icons/react";
import { toast } from "sonner";
import { useDealsStore } from "@/stores/deals-store";
import { useAppStore } from "@/stores/app-store";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { getDealSearchText } from "@/lib/deal-display";
import { DealsKanbanBoard } from "@/components/deals/deals-kanban-board";
import { cn } from "@/lib/utils";

function DealsPageContent() {
  const deals = useDealsStore((s) => s.deals);
  const isSyncing = useAppStore((s) => s.isSyncing);
  const syncWithAmo = useAppStore((s) => s.syncWithAmo);
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const unread = searchParams.get("unread") === "1";
  const highlightStatus = searchParams.get("status");

  const filtered = useMemo(() => {
    return deals.filter((d) => {
      if (search && !getDealSearchText(d).toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      if (unread && !d.hasUnreadMessage) return false;
      if (highlightStatus && d.status !== highlightStatus) return false;
      return true;
    });
  }, [deals, search, unread, highlightStatus]);

  const handleAmoSync = async () => {
    await syncWithAmo();
    toast.success("Сделки обновлены из AmoCRM");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[var(--text-primary)]">Сделки</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Воронка продаж, переписка и звонки по клиентам
          </p>
        </div>
        <Button
          type="button"
          className={cn(
            buttonVariants({ size: "default" }),
            "gap-2 bg-[var(--accent-blue)] text-white hover:bg-[var(--accent-blue-hover)]"
          )}
          onClick={() => void handleAmoSync()}
          disabled={isSyncing}
        >
          <ArrowsClockwise size={16} weight="bold" className={isSyncing ? "animate-spin" : ""} />
          {isSyncing ? "Синхронизация..." : "Синхронизировать с Amo"}
        </Button>
      </div>

      <div className="app-panel flex min-h-[calc(100vh-11rem)] flex-col gap-4 overflow-hidden p-4 md:p-6">
        <div className="relative min-w-[220px] max-w-md">
          <MagnifyingGlass
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
          />
          <Input
            placeholder="Поиск"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="app-card flex flex-1 items-center justify-center py-16 text-[var(--text-secondary)]">
            Нет сделок по заданным фильтрам
          </div>
        ) : (
          <DealsKanbanBoard deals={filtered} className="flex-1 min-h-0" fromDeals />
        )}
      </div>
    </div>
  );
}

export default function DealsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[var(--text-secondary)]">Загрузка...</div>}>
      <DealsPageContent />
    </Suspense>
  );
}
