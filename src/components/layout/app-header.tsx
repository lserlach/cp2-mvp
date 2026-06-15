"use client";

import { useState } from "react";
import Link from "next/link";
import { MagnifyingGlass, Bell } from "@phosphor-icons/react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDealsStore } from "@/stores/deals-store";
import { GlobalSearch } from "@/components/layout/global-search";
import { NotificationsDialog } from "@/components/layout/notifications-dialog";
import { MakeDiffLogo } from "@/components/shared/makediff-logo";

export function AppHeader() {
  const activity = useDealsStore((s) => s.activity);
  const unreadActivity = activity.filter((a) => !a.read);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  return (
    <>
      <header className="relative z-10 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[var(--border-custom)]/60 bg-white px-4 shadow-[var(--shadow-header)] md:px-6">
        <Link href="/dashboard" className="flex shrink-0 items-center" aria-label="MakeDiff Sales Hub">
          <MakeDiffLogo variant="full" className="h-7" />
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Поиск"
            onClick={() => setSearchOpen(true)}
          >
            <MagnifyingGlass size={18} />
          </Button>

          <button
            type="button"
            onClick={() => setNotificationsOpen(true)}
            className={cn(buttonVariants({ variant: "outline", size: "icon" }), "relative")}
            aria-label="Уведомления"
          >
            <Bell size={18} />
            {unreadActivity.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--error)] text-[10px] text-white">
                {unreadActivity.length}
              </span>
            )}
          </button>
        </div>
      </header>
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
      <NotificationsDialog open={notificationsOpen} onOpenChange={setNotificationsOpen} />
    </>
  );
}
