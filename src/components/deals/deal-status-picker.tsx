"use client";

import { CaretDown } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { DealStatus } from "@/types";
import { DEAL_STATUS_LABELS, DEAL_FUNNEL_ORDER } from "@/types";
import { getDealFunnelColumnTone } from "@/config/deals-funnel";
import { useDealsStore } from "@/stores/deals-store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getDealStatusBadgeClassName } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";

interface DealStatusPickerProps {
  dealId: string;
  status: DealStatus;
}

export function DealStatusPicker({ dealId, status }: DealStatusPickerProps) {
  const updateDeal = useDealsStore((s) => s.updateDeal);

  const handleSelect = (nextStatus: DealStatus) => {
    if (nextStatus === status) return;
    updateDeal(dealId, { status: nextStatus });
    toast.success(`Статус: ${DEAL_STATUS_LABELS[nextStatus]}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          getDealStatusBadgeClassName(status, "md"),
          "cursor-pointer gap-1.5 transition-opacity hover:opacity-90"
        )}
      >
        {DEAL_STATUS_LABELS[status]}
        <CaretDown size={14} className="shrink-0 opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-72 w-64">
        {DEAL_FUNNEL_ORDER.map((option) => {
          const isNegative = getDealFunnelColumnTone(option) === "negative";
          return (
            <DropdownMenuItem key={option} onClick={() => handleSelect(option)}>
              <span
                className={cn(
                  "mr-2 inline-block h-2 w-2 shrink-0 rounded-full",
                  isNegative ? "bg-[var(--error)]" : "bg-[var(--accent-blue)]"
                )}
                aria-hidden
              />
              <span className={option === status ? "font-medium" : undefined}>
                {DEAL_STATUS_LABELS[option]}
              </span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
