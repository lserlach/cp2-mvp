"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowSquareOut,
  Copy,
  DotsThree,
  Files,
  FilePlus,
  PencilSimple,
  Trash,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { useProposalsStore } from "@/stores/proposals-store";
import { useDealsStore } from "@/stores/deals-store";
import { useSettingsStore } from "@/stores/settings-store";
import { ProposalStatusBadge } from "@/components/shared/status-badge";
import { getPublicProposalUrl } from "@/lib/proposal-url";
import { copyToClipboard } from "@/lib/pdf/export-proposal";
import { PROPOSAL_STATUS_LABELS } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

function ProposalsPageContent() {
  const router = useRouter();
  const proposals = useProposalsStore((s) => s.proposals);
  const getDeal = useDealsStore((s) => s.getDeal);
  const duplicateProposal = useProposalsStore((s) => s.duplicateProposal);
  const deleteProposal = useProposalsStore((s) => s.deleteProposal);
  const domain = useSettingsStore((s) => s.proposalSettings.domain);

  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(searchParams.get("status") ?? "all");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return proposals.filter((p) => {
      if (search && !`${p.title} ${p.slug}`.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      if (status !== "all" && p.status !== status) return false;
      return true;
    });
  }, [proposals, search, status]);

  const getProposalUrl = (slug: string) => getPublicProposalUrl(slug, domain);

  const handleCopyLink = (slug: string) => {
    copyToClipboard(getProposalUrl(slug), "Ссылка на КП скопирована");
  };

  const handleDuplicate = (id: string) => {
    const newId = duplicateProposal(id);
    if (newId) toast.success("Копия создана");
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteProposal(deleteId);
    setDeleteId(null);
    toast.success("КП удалено");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[var(--text-primary)]">Коммерческие предложения</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Управление КП, ссылками и аналитикой просмотров
          </p>
        </div>
        <Link
          href="/proposals/new"
          className={cn(
            buttonVariants({ size: "default" }),
            "gap-1.5 bg-[var(--accent-blue)] text-white hover:bg-[var(--accent-blue-hover)]"
          )}
        >
          <FilePlus size={18} weight="bold" />
          Создать КП
        </Link>
      </div>

      <div className="app-panel space-y-6 p-4 md:p-6">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1">
            <Input
              placeholder="Поиск по названию или slug..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={status} onValueChange={(v) => setStatus(v ?? "all")}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Статус" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все статусы</SelectItem>
              {Object.entries(PROPOSAL_STATUS_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>
                  {v}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {filtered.length === 0 ? (
          <p className="py-12 text-center text-[var(--text-secondary)]">Нет КП по заданным фильтрам</p>
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[1080px] table-fixed">
              <colgroup>
                <col style={{ width: 160 }} />
                <col style={{ width: 280 }} />
                <col style={{ width: 120 }} />
                <col style={{ width: 120 }} />
                <col style={{ width: 220 }} />
                <col style={{ width: 132 }} />
                <col style={{ width: 48 }} />
              </colgroup>
            <TableHeader>
              <TableRow>
                <TableHead>Slug</TableHead>
                <TableHead>Название</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Стоимость</TableHead>
                <TableHead>Сделка</TableHead>
                <TableHead>Обновлено</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((proposal) => {
                const editHref = `/proposals/${proposal.id}/edit`;
                const deal = proposal.dealId ? getDeal(proposal.dealId) : undefined;
                const amoLink = deal?.amoUrl ?? proposal.amoUrl;
                const amoLabel = deal?.projectName || deal?.clientName || "AmoCRM";

                return (
                  <TableRow
                    key={proposal.id}
                    className="cursor-pointer hover:bg-[var(--accent-light)]/70"
                    onClick={() => router.push(editHref)}
                  >
                    <TableCell className="truncate text-sm font-mono text-[var(--text-secondary)]">
                      {proposal.slug}
                    </TableCell>
                    <TableCell className="truncate font-medium text-[var(--text-primary)]">
                      {proposal.title}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <ProposalStatusBadge status={proposal.status} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm">{formatCurrency(proposal.totalCost)}</TableCell>
                    <TableCell className="truncate" onClick={(e) => e.stopPropagation()}>
                      {amoLink ? (
                        <a
                          href={amoLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-full items-center gap-1 text-sm text-[var(--accent-blue)] hover:underline"
                          title={`Открыть сделку в AmoCRM — ${amoLabel}`}
                        >
                          <span className="truncate">{amoLabel}</span>
                          <ArrowSquareOut size={14} className="shrink-0" />
                        </a>
                      ) : (
                        <span className="text-sm text-[var(--text-secondary)]">—</span>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm">{formatDate(proposal.updatedAt)}</TableCell>
                    <TableCell className="w-12 px-2" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}>
                          <DotsThree size={18} />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => router.push(`/proposals/${proposal.id}/edit`)}>
                            <PencilSimple size={14} className="mr-2" />
                            Редактировать
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => window.open(`/${proposal.slug}`, "_blank")}>
                            <ArrowSquareOut size={14} className="mr-2" />
                            Открыть КП
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleCopyLink(proposal.slug)}>
                            <Copy size={14} className="mr-2" />
                            Копировать ссылку
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDuplicate(proposal.id)}>
                            <Files size={14} className="mr-2" />
                            Дублировать
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-[var(--error)]"
                            onClick={() => setDeleteId(proposal.id)}
                          >
                            <Trash size={14} className="mr-2" />
                            Удалить
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          </div>
        )}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить коммерческое предложение?</AlertDialogTitle>
            <AlertDialogDescription>
              Действие необратимо. Публичная ссылка перестанет работать.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function ProposalsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[var(--text-secondary)]">Загрузка...</div>}>
      <ProposalsPageContent />
    </Suspense>
  );
}
