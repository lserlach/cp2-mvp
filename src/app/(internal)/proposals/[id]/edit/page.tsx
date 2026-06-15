"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import { useProposalsStore } from "@/stores/proposals-store";
import { ProposalEditor } from "@/components/proposals/editor/proposal-editor";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Link as LinkIcon } from "@phosphor-icons/react";
import { getPublicProposalUrl } from "@/lib/proposal-url";

interface EditProposalPageProps {
  params: Promise<{ id: string }>;
}

export default function EditProposalPage({ params }: EditProposalPageProps) {
  const { id } = use(params);
  const proposals = useProposalsStore((s) => s.proposals);
  const proposal = useMemo(() => proposals.find((p) => p.id === id), [proposals, id]);

  if (!proposal) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg font-medium text-[var(--text-primary)]">КП не найдено</p>
        <Button variant="outline" className="mt-4" render={<Link href="/proposals" />}>
          <ArrowLeft className="size-4" />
          К списку КП
        </Button>
      </div>
    );
  }

  const publicUrl = getPublicProposalUrl(proposal.slug);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" render={<Link href="/proposals" />}>
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">Редактор КП</h1>
            <p className="text-sm text-[var(--text-secondary)]">{proposal.title}</p>
          </div>
        </div>
        {proposal.status === "published" && (
          <a
            href={publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-[var(--accent-blue)] hover:underline"
          >
            <LinkIcon className="size-4" />
            {publicUrl}
          </a>
        )}
      </div>
      <ProposalEditor proposal={proposal} />
    </div>
  );
}
