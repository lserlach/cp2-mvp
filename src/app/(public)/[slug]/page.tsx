"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useProposalsStore } from "@/stores/proposals-store";
import { useProposalAnalytics } from "@/hooks/use-proposal-analytics";
import { PublicProposalView } from "@/components/proposals/public-proposal-view";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FileText } from "@phosphor-icons/react";

export default function PublicProposalPage() {
  const params = useParams();
  const slug = typeof params.slug === "string" ? params.slug : "";
  const proposals = useProposalsStore((s) => s.proposals);
  const proposal = useMemo(() => proposals.find((p) => p.slug === slug), [proposals, slug]);

  useProposalAnalytics(slug);

  if (!proposal) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <FileText size={48} className="text-[var(--text-secondary)]" />
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">Предложение не найдено</h1>
        <p className="max-w-md text-sm text-[var(--text-secondary)]">
          Ссылка недействительна или коммерческое предложение было удалено.
        </p>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
          На главную
        </Link>
      </div>
    );
  }

  return <PublicProposalView proposal={proposal} />;
}
