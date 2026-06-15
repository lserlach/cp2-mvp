"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  FileText,
  Phone,
  ListChecks,
  LinkSimple,
  CheckCircle,
} from "@phosphor-icons/react";
import type { ActivityEvent, ActivityType } from "@/types";
import { useDealsStore } from "@/stores/deals-store";
import {
  ACTIVITY_SECTIONS,
  ACTIVITY_TYPE_LABELS,
} from "@/config/activity-notifications";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

const SECTION_ICONS: Record<string, React.ReactNode> = {
  proposals: <FileText size={16} />,
  calls: <Phone size={16} />,
  tasks: <ListChecks size={16} />,
  amo: <LinkSimple size={16} />,
};

function getActivityHref(event: ActivityEvent): string | null {
  if (event.proposalId) return `/proposals/${event.proposalId}/edit`;
  if (event.dealId) return `/deals/${event.dealId}`;
  return null;
}

interface NotificationsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NotificationsDialog({ open, onOpenChange }: NotificationsDialogProps) {
  const router = useRouter();
  const activity = useDealsStore((s) => s.activity);
  const getDeal = useDealsStore((s) => s.getDeal);
  const markActivityRead = useDealsStore((s) => s.markActivityRead);
  const markAllActivityRead = useDealsStore((s) => s.markAllActivityRead);

  const unreadCount = activity.filter((a) => !a.read).length;

  const grouped = useMemo(() => {
    const sorted = [...activity].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return ACTIVITY_SECTIONS.map((section) => ({
      ...section,
      items: sorted.filter((e) => section.types.includes(e.type)),
    })).filter((s) => s.items.length > 0);
  }, [activity]);

  const handleOpen = (event: ActivityEvent) => {
    markActivityRead(event.id);
    const href = getActivityHref(event);
    if (href) {
      onOpenChange(false);
      router.push(href);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="border-b border-[var(--border-custom)] px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Bell size={20} />
              Уведомления
              {unreadCount > 0 && (
                <span className="rounded-full bg-[var(--error)] px-2 py-0.5 text-xs font-medium text-white">
                  {unreadCount}
                </span>
              )}
            </DialogTitle>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="shrink-0 text-[var(--accent-blue)]"
                onClick={markAllActivityRead}
              >
                <CheckCircle size={16} className="mr-1" />
                Прочитать все
              </Button>
            )}
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(85vh-80px)] flex-1">
          {grouped.length === 0 ? (
            <p className="py-16 text-center text-sm text-[var(--text-secondary)]">
              Нет уведомлений
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-custom)]">
              {grouped.map((section) => (
                <section key={section.id} className="px-5 py-4">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                    {SECTION_ICONS[section.id]}
                    {section.title}
                  </h3>
                  <ul className="space-y-1">
                    {section.items.map((event) => (
                      <NotificationItem
                        key={event.id}
                        event={event}
                        dealName={event.dealId ? getDeal(event.dealId)?.projectName : undefined}
                        onOpen={() => handleOpen(event)}
                        onMarkRead={() => markActivityRead(event.id)}
                      />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

function NotificationItem({
  event,
  dealName,
  onOpen,
  onMarkRead,
}: {
  event: ActivityEvent;
  dealName?: string;
  onOpen: () => void;
  onMarkRead: () => void;
}) {
  const href = getActivityHref(event);
  const typeLabel = ACTIVITY_TYPE_LABELS[event.type as ActivityType];

  const content = (
    <>
      <div className="flex items-start gap-2">
        {!event.read && (
          <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[var(--accent-blue)]" />
        )}
        {event.read && <span className="mt-1.5 size-2 shrink-0" />}
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "text-sm leading-snug",
              event.read
                ? "text-[var(--text-secondary)]"
                : "font-medium text-[var(--text-primary)]"
            )}
          >
            {event.title}
          </p>
          {event.description && (
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{event.description}</p>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-secondary)]">
            <span>{typeLabel}</span>
            {dealName && (
              <>
                <span>·</span>
                <span>{dealName}</span>
              </>
            )}
            <span>·</span>
            <span>{formatRelative(event.createdAt)}</span>
          </div>
        </div>
      </div>
    </>
  );

  if (href) {
    return (
      <li>
        <button
          type="button"
          onClick={onOpen}
          className={cn(
            "w-full rounded-[var(--radius-control)] px-2 py-2.5 text-left transition-colors hover:bg-[var(--accent-light)]/70",
            !event.read && "bg-[var(--accent-light)]/30"
          )}
        >
          {content}
        </button>
      </li>
    );
  }

  return (
    <li>
      <button
        type="button"
        onClick={onMarkRead}
        className={cn(
          "w-full rounded-[var(--radius-control)] px-2 py-2.5 text-left transition-colors hover:bg-[var(--accent-light)]/70",
          !event.read && "bg-[var(--accent-light)]/30"
        )}
      >
        {content}
      </button>
    </li>
  );
}
