"use client";

import { Suspense, use, useEffect } from "react";
import Link from "next/link";
import { useProposalsStore } from "@/stores/proposals-store";
import { useWizardStore } from "@/stores/proposal-wizard-store";
import { ProposalWizard } from "@/components/proposals/wizard/proposal-wizard";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Link as LinkIcon } from "@phosphor-icons/react";
import { getPublicProposalUrl } from "@/lib/proposal-url";

interface EditProposalPageProps {
  params: Promise<{ id: string }>;
}

function EditProposalContent({ proposalId }: { proposalId: string }) {
  const proposal = useProposalsStore((s) => s.getProposal(proposalId));
  const initEditWizard = useWizardStore((s) => s.initEditWizard);

  useEffect(() => {
    initEditWizard(proposalId);
  }, [initEditWizard, proposalId]);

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
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
      <div className="flex shrink-0 items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" render={<Link href="/proposals" />}>
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Редактор КП</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{proposal.title}</p>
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
      <ProposalWizard variant="edit" />
    </div>
  );
}

export default function EditProposalPage({ params }: EditProposalPageProps) {
  const { id } = use(params);

  return (
    <Suspense fallback={<div className="p-6 text-[var(--text-secondary)]">Загрузка...</div>}>
      <EditProposalContent proposalId={id} />
    </Suspense>
  );
}
