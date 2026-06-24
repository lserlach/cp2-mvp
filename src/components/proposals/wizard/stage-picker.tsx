"use client";

import { useState } from "react";
import { useLibraryStore } from "@/stores/library-store";
import { formatCurrency } from "@/lib/format";
import type { LibraryStage } from "@/types";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Stack, UserCircle } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

interface StagePickerProps {
  onPickLibraryStage: (stage: LibraryStage) => void;
  onAddEmpty: () => void;
  triggerLabel?: string;
  triggerSize?: "sm" | "default";
  triggerVariant?: "default" | "outline" | "ghost";
  className?: string;
}

export function StagePicker({
  onPickLibraryStage,
  onAddEmpty,
  triggerLabel = "Добавить этап",
  triggerSize = "sm",
  triggerVariant = "default",
  className,
}: StagePickerProps) {
  const libraryStages = useLibraryStore((s) => s.stages);
  const [open, setOpen] = useState(false);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        className={cn(buttonVariants({ variant: triggerVariant, size: triggerSize }), className)}
      >
        <Plus className="size-4" />
        {triggerLabel}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-80 max-h-80 overflow-y-auto">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-2">
            <Stack className="size-4" />
            Шаблоны этапов
          </DropdownMenuLabel>
          {libraryStages.length === 0 ? (
            <DropdownMenuItem disabled className="text-xs text-[var(--text-secondary)]">
              В библиотеке пока нет шаблонов этапов
            </DropdownMenuItem>
          ) : (
            libraryStages.map((stage) => (
              <DropdownMenuItem
                key={stage.id}
                className="flex cursor-pointer flex-col items-start gap-0.5 py-2"
                onClick={() => {
                  onPickLibraryStage(stage);
                  setOpen(false);
                }}
              >
                <span className="font-medium text-[var(--text-primary)]">{stage.name}</span>
                <span className="text-xs text-[var(--text-secondary)]">
                  {stage.durationDays} раб. дн. · {formatCurrency(stage.cost)}
                </span>
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-2">
            <UserCircle className="size-4" weight="duotone" />
            Свой этап
          </DropdownMenuLabel>
          <DropdownMenuItem
            className="flex cursor-pointer flex-col items-start gap-0.5 py-2"
            onClick={() => {
              onAddEmpty();
              setOpen(false);
            }}
          >
            <span className="font-medium text-[var(--accent-blue)]">Пустой этап</span>
            <span className="text-xs text-[var(--text-secondary)]">
              Без шаблона · заполните вручную
            </span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
