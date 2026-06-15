"use client";

import Link from "next/link";
import { FilePlus } from "@phosphor-icons/react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DashboardQuickActions() {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <Link href="/proposals/new" className={cn(buttonVariants(), "gap-2")}>
        <FilePlus size={18} weight="bold" />
        Создать КП
      </Link>
    </div>
  );
}
