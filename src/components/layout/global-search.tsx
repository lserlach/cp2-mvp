"use client";

import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useDealsStore } from "@/stores/deals-store";
import { useProposalsStore } from "@/stores/proposals-store";
import { useTasksStore } from "@/stores/tasks-store";
import { formatDealOptionLabel, getDealSearchText } from "@/lib/deal-display";

interface GlobalSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GlobalSearch({ open, onOpenChange }: GlobalSearchProps) {
  const router = useRouter();
  const deals = useDealsStore((s) => s.deals);
  const proposals = useProposalsStore((s) => s.proposals);
  const tasks = useTasksStore((s) => s.tasks);

  return (
    <CommandDialog
      title="Поиск"
      description="Поиск сделок, коммерческих предложений и задач"
      open={open}
      onOpenChange={onOpenChange}
    >
      <CommandInput placeholder="Поиск сделок, КП, задач..." />
      <CommandList>
        <CommandEmpty>Ничего не найдено</CommandEmpty>
        <CommandGroup heading="Сделки">
          {deals.slice(0, 5).map((d) => (
            <CommandItem
              key={d.id}
              value={getDealSearchText(d)}
              onSelect={() => {
                router.push(`/deals/${d.id}`);
                onOpenChange(false);
              }}
            >
              {formatDealOptionLabel(d)}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="КП">
          {proposals.slice(0, 5).map((p) => (
            <CommandItem
              key={p.id}
              value={p.title}
              onSelect={() => {
                router.push(`/proposals/${p.id}/edit`);
                onOpenChange(false);
              }}
            >
              {p.title}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Задачи">
          {tasks.filter((t) => t.status !== "completed").slice(0, 5).map((t) => (
            <CommandItem
              key={t.id}
              value={`${t.projectName} ${t.title}`}
              onSelect={() => {
                router.push(`/deals/${t.dealId}`);
                onOpenChange(false);
              }}
            >
              {t.projectName}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
