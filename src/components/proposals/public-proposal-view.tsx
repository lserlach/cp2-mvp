"use client";

import { useState } from "react";
import type { Proposal } from "@/types";
import { ProposalPreview } from "@/components/proposals/blocks/block-renderer";
import { getProposalTotalDays } from "@/lib/proposals/stage-pricing";
import type { CustomPaymentRow } from "@/lib/proposals/payment-schedule";
import { useProposalsStore } from "@/stores/proposals-store";
import { exportProposalPdf } from "@/lib/pdf/export-proposal";
import { getPublicProposalUrl } from "@/lib/proposal-url";
import { PublicProposalHeader } from "@/components/proposals/public/public-proposal-header";
import { PublicProposalFooterCta } from "@/components/proposals/public/public-proposal-footer-cta";
import "@/styles/public-proposal.css";

interface PublicProposalViewProps {
  proposal: Proposal;
  showActions?: boolean;
}

function extractCustomPaymentRows(proposal: Proposal): CustomPaymentRow[] {
  const paymentBlock = proposal.blocks.find((block) => block.type === "payment");
  return (paymentBlock?.content.customRows as CustomPaymentRow[] | undefined) ?? [];
}

export function PublicProposalView({ proposal, showActions = true }: PublicProposalViewProps) {
  const recordPdfDownload = useProposalsStore((s) => s.recordPdfDownload);
  const [pdfLoading, setPdfLoading] = useState(false);
  const customPaymentRows = extractCustomPaymentRows(proposal);

  const proposalUrl =
    typeof window !== "undefined"
      ? window.location.href
      : getPublicProposalUrl(proposal.slug);

  const handlePdf = async () => {
    setPdfLoading(true);
    const ok = await exportProposalPdf("proposal-public-content", `${proposal.slug}.pdf`);
    if (ok) recordPdfDownload(proposal.slug);
    setPdfLoading(false);
  };

  return (
    <div className="public-proposal min-h-screen print:min-h-0">
      {showActions && <PublicProposalHeader />}

      <main className="public-proposal-shell pb-16 pt-4 print:py-0">
        <div
          id="proposal-public-content"
          className="print:space-y-6 [&_section]:print:break-inside-avoid"
        >
          <ProposalPreview
            variant="public"
            blocks={proposal.blocks}
            stages={proposal.stages}
            totalCost={proposal.totalCost}
            totalDays={getProposalTotalDays(proposal)}
            workStartDate={proposal.workStartDate}
            paymentScheduleFormat={proposal.paymentScheduleFormat}
            customPaymentRows={customPaymentRows}
            proposalTitle={proposal.title}
            proposalSlug={proposal.slug}
            offerStartsAt={proposal.publishedAt ?? proposal.createdAt}
          />
        </div>
      </main>

      {showActions && (
        <div className="public-proposal-shell pb-16">
          <PublicProposalFooterCta
            onDownloadPdf={() => void handlePdf()}
            pdfLoading={pdfLoading}
            proposalUrl={proposalUrl}
          />
        </div>
      )}
    </div>
  );
}
