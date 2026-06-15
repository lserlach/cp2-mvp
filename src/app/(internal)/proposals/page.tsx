"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { isSameMonth, parseISO } from "date-fns";
import {
  CalendarBlank,
  Copy,
  DotsThree,
  Eye,
  FilePdf,
  Files,
  Globe,
  PencilSimple,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { DEMO_REFERENCE_DATE } from "@/config/demo-date";
import { useProposalsStore } from "@/stores/proposals-store";
import { useDealsStore } from "@/stores/deals-store";
import { useSettingsStore } from "@/stores/settings-store";
import { StatCard } from "@/components/shared/stat-card";
import { ProposalStatusBadge } from "@/components/shared/status-badge";
import { ProposalPreview } from "@/components/proposals/blocks/block-renderer";
import { getProposalTotalDays } from "@/lib/proposals/stage-pricing";
import { getPublicProposalUrl } from "@/lib/proposal-url";
import { exportProposalPdf, copyToClipboard } from "@/lib/pdf/export-proposal";
import { PROPOSAL_STATUS_LABELS } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  const duplicateProposal = useProposalsStore((s) => s.duplicateProposal);
  const deleteProposal = useProposalsStore((s) => s.deleteProposal);
  const recordPdfDownload = useProposalsStore((s) => s.recordPdfDownload);
  const getDeal = useDealsStore((s) => s.getDeal);
  const domain = useSettingsStore((s) => s.proposalSettings.domain);

  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(searchParams.get("status") ?? "all");
  const [pdfProposalId, setPdfProposalId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const pdfProposal = pdfProposalId
    ? proposals.find((p) => p.id === pdfProposalId)
    : undefined;

  const stats = useMemo(() => {
    const referenceDate = parseISO(DEMO_REFERENCE_DATE);
    const drafts = proposals.filter((p) => p.status === "draft").length;
    const published = proposals.filter((p) => p.status === "published").length;
    const createdThisMonth = proposals.filter((p) =>
      isSameMonth(parseISO(p.createdAt), referenceDate)
    ).length;
    const totalViews = proposals.reduce((sum, p) => sum + p.analytics.views, 0);
    return { drafts, published, createdThisMonth, totalViews };
  }, [proposals]);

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

  const handleExportPdf = async () => {
    if (!pdfProposal) return;
    const ok = await exportProposalPdf("proposal-pdf-preview", `${pdfProposal.slug}.pdf`);
    if (ok) {
      recordPdfDownload(pdfProposal.slug);
      setPdfProposalId(null);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatus("all");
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
            "bg-[var(--accent-blue)] text-white hover:bg-[var(--accent-blue-hover)]"
          )}
        >
          <Plus size={16} className="mr-1.5" />
          Создать КП
        </Link>
      </div>

      <div className="app-panel space-y-6 p-4 md:p-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            value={stats.drafts}
            label="Черновики"
            icon={<PencilSimple size={24} />}
            className="base-blue-card shadow-none"
          />
          <StatCard
            value={stats.published}
            label="Опубликовано"
            icon={<Globe size={24} />}
            className="base-blue-card shadow-none"
          />
          <StatCard
            value={stats.createdThisMonth}
            label="КП в этом месяце"
            icon={<CalendarBlank size={24} />}
            className="base-blue-card shadow-none"
          />
          <StatCard
            value={stats.totalViews}
            label="Просмотров всего"
            icon={<Eye size={24} />}
            className="base-blue-card shadow-none"
          />
        </div>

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
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Сбросить
          </Button>
        </div>

        {filtered.length === 0 ? (
          <p className="py-12 text-center text-[var(--text-secondary)]">Нет КП по заданным фильтрам</p>
        ) : (
          <div className="overflow-hidden">
            <Table className="table-fixed">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[13%]">Slug</TableHead>
                <TableHead className="w-[18%]">Сделка</TableHead>
                <TableHead className="w-[30%]">Название</TableHead>
                <TableHead className="w-[12%]">Статус</TableHead>
                <TableHead className="w-[14%]">Стоимость</TableHead>
                <TableHead className="w-[13%]">Обновлено</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((proposal) => {
                const deal = proposal.dealId ? getDeal(proposal.dealId) : undefined;
                const editHref = `/proposals/${proposal.id}/edit`;

                return (
                  <TableRow
                    key={proposal.id}
                    className="cursor-pointer hover:bg-[var(--accent-light)]/70"
                    onClick={() => router.push(editHref)}
                  >
                    <TableCell className="max-w-0 truncate text-sm font-mono text-[var(--text-secondary)]">
                      {proposal.slug}
                    </TableCell>
                    <TableCell className="max-w-0 truncate text-sm" onClick={(e) => e.stopPropagation()}>
                      {deal ? (
                        <Link
                          href={`/deals/${deal.id}`}
                          className="block truncate text-[var(--accent-blue)] hover:underline"
                        >
                          {deal.projectName}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="max-w-0 truncate font-medium text-[var(--text-primary)]">
                      {proposal.title}
                    </TableCell>
                    <TableCell>
                      <ProposalStatusBadge status={proposal.status} />
                    </TableCell>
                    <TableCell className="text-sm">{formatCurrency(proposal.totalCost)}</TableCell>
                    <TableCell className="text-sm">{formatDate(proposal.updatedAt)}</TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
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
                            <Eye size={14} className="mr-2" />
                            Открыть публичную страницу
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleCopyLink(proposal.slug)}>
                            <Copy size={14} className="mr-2" />
                            Копировать ссылку
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setPdfProposalId(proposal.id)}>
                            <FilePdf size={14} className="mr-2" />
                            Скачать PDF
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

      <Dialog open={!!pdfProposal} onOpenChange={(open) => !open && setPdfProposalId(null)}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Экспорт PDF — {pdfProposal?.title}</DialogTitle>
          </DialogHeader>
          {pdfProposal && (
            <div className="space-y-4">
              <div id="proposal-pdf-preview" className="rounded-[var(--radius-card)] border border-[var(--border-custom)] p-6">
                <ProposalPreview
                  blocks={pdfProposal.blocks}
                  stages={pdfProposal.stages}
                  totalCost={pdfProposal.totalCost}
                  totalDays={getProposalTotalDays(pdfProposal)}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setPdfProposalId(null)}>
                  Отмена
                </Button>
                <Button
                  className="bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]"
                  onClick={handleExportPdf}
                >
                  <FilePdf size={16} className="mr-1.5" />
                  Сформировать PDF
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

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
