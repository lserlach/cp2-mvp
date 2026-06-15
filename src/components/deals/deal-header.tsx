"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowSquareOut,
  FileText,
  Phone,
  Robot,
} from "@phosphor-icons/react";
import type { Deal } from "@/types";
import { Button, buttonVariants } from "@/components/ui/button";
import { DealStatusBadge, ProposalStatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";

interface DealHeaderProps {
  deal: Deal;
  onTabChange?: (tab: string) => void;
  showBackLink?: boolean;
}

export function DealHeader({ deal, onTabChange, showBackLink = true }: DealHeaderProps) {
  return (
    <div className="space-y-4">
      {showBackLink && (
        <Link
          href="/deals"
          className="inline-flex items-center gap-1 text-sm text-[var(--text-secondary)] hover:text-[var(--accent-blue)]"
        >
          <ArrowLeft size={16} />
          Все сделки
        </Link>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">{deal.projectName}</h1>
            {deal.hasUnreadMessage && (
              <span className="rounded-full bg-[var(--error)] px-2 py-0.5 text-xs font-medium text-white">
                Новое сообщение
              </span>
            )}
          </div>
          <p className="mt-1 text-lg text-[var(--text-secondary)]">{deal.clientName}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <DealStatusBadge status={deal.status} />
            {deal.proposalStatus && <ProposalStatusBadge status={deal.proposalStatus} />}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => window.open(deal.amoUrl, "_blank")}>
            <ArrowSquareOut size={16} className="mr-1" />
            AmoCRM
          </Button>
          {deal.proposalId ? (
            <Link
              href={`/proposals/${deal.proposalId}/edit`}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              <FileText size={16} className="mr-1" />
              КП
            </Link>
          ) : (
            <Link
              href={`/proposals/new?dealId=${deal.id}`}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              <FileText size={16} className="mr-1" />
              Создать КП
            </Link>
          )}
          <Button variant="outline" size="sm" onClick={() => onTabChange?.("calls")}>
            <Phone size={16} className="mr-1" />
            Звонки
          </Button>
          <Button size="sm" onClick={() => onTabChange?.("assistant")}>
            <Robot size={16} className="mr-1" />
            AI-ассистент
          </Button>
        </div>
      </div>
    </div>
  );
}
