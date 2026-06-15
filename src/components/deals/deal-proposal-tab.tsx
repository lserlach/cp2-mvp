"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowSquareOut, Eye, FileText, Plus } from "@phosphor-icons/react";
import type { Deal } from "@/types";
import { useProposalsStore } from "@/stores/proposals-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { ProposalStatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/shared/stat-card";
import { getProposalTotalDays } from "@/lib/proposals/stage-pricing";
import { formatCurrency, formatDate, formatViewTime } from "@/lib/format";
import { getPublicProposalUrl } from "@/lib/proposal-url";
import { cn } from "@/lib/utils";

interface DealProposalTabProps {
  deal: Deal;
}

export function DealProposalTab({ deal }: DealProposalTabProps) {
  const proposals = useProposalsStore((s) => s.proposals);
  const proposal = useMemo(() => proposals.find((p) => p.dealId === deal.id), [proposals, deal.id]);

  if (!proposal) {
    return (
      <EmptyState
        icon={<FileText size={40} />}
        title="КП ещё не создано"
        description="Создайте коммерческое предложение на основе данных сделки"
        action={
          <Link href={`/proposals/new?dealId=${deal.id}`} className={cn(buttonVariants())}>
            <Plus size={16} className="mr-2" />
            Создать КП
          </Link>
        }
      />
    );
  }

  const publicUrl = getPublicProposalUrl(proposal.slug);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">{proposal.title}</h3>
          <div className="mt-2 flex items-center gap-2">
            <ProposalStatusBadge status={proposal.status} />
            <span className="text-sm text-[var(--text-secondary)]">
              Обновлено {formatDate(proposal.updatedAt)}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/proposals/${proposal.id}/edit`}
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            <FileText size={16} className="mr-2" />
            Редактировать
          </Link>
          {proposal.status === "published" && (
            <Button variant="outline" onClick={() => window.open(publicUrl, "_blank")}>
              <ArrowSquareOut size={16} className="mr-2" />
              Открыть публичную ссылку
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard value={formatCurrency(proposal.totalCost)} label="Стоимость" />
        <StatCard value={`${getProposalTotalDays(proposal)} раб. дн.`} label="Срок" />
        <StatCard value={proposal.analytics.views} label="Просмотры" icon={<Eye size={24} />} />
        <StatCard
          value={formatViewTime(proposal.analytics.totalViewTimeSeconds)}
          label="Время просмотра"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Детали КП</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-[var(--text-secondary)]">Блоков</p>
            <p className="font-medium">{proposal.blocks.length}</p>
          </div>
          <div>
            <p className="text-[var(--text-secondary)]">Этапов</p>
            <p className="font-medium">{proposal.stages.length}</p>
          </div>
          <div>
            <p className="text-[var(--text-secondary)]">Slug</p>
            <p className="font-medium">{proposal.slug}</p>
          </div>
          {proposal.publishedAt && (
            <div>
              <p className="text-[var(--text-secondary)]">Опубликовано</p>
              <p className="font-medium">{formatDate(proposal.publishedAt)}</p>
            </div>
          )}
          <div>
            <p className="text-[var(--text-secondary)]">PDF скачан</p>
            <p className="font-medium">{proposal.analytics.pdfDownloaded ? "Да" : "Нет"}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
