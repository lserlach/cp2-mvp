"use client";

import { DownloadSimple, ShareNetwork, Globe } from "@phosphor-icons/react";
import { branding } from "@/config/branding";
import { copyToClipboard } from "@/lib/pdf/export-proposal";
import { PublicProposalButton } from "./public-proposal-button";
import styles from "./public-proposal-footer-cta.module.css";

interface PublicProposalFooterCtaProps {
  onDownloadPdf: () => void;
  pdfLoading?: boolean;
  proposalUrl: string;
}

export function PublicProposalFooterCta({
  onDownloadPdf,
  pdfLoading,
  proposalUrl,
}: PublicProposalFooterCtaProps) {
  const handleShare = () => {
    void copyToClipboard(proposalUrl, "Ссылка скопирована");
  };

  return (
    <section className={`${styles.footer} print:hidden`}>
      <div className={styles.content}>
        <h2 className={styles.title}>Сохраните наше предложение для дальнейшей работы</h2>
        <p className={styles.description}>
          Скачайте PDF-версию коммерческого предложения, отправьте ссылку коллеге или перейдите на наш
          сайт, чтобы узнать больше о наших проектах
        </p>
      </div>

      <div className={styles.actions}>
        <PublicProposalButton
          variant="white"
          className={`${styles.actionButton} ${styles.actionButtonPrimary}`}
          onClick={onDownloadPdf}
          disabled={pdfLoading}
        >
          <DownloadSimple className="size-6" weight="bold" />
          {pdfLoading ? "Генерация…" : "Скачать PDF"}
        </PublicProposalButton>
        <PublicProposalButton
          variant="ghost-white"
          className={styles.actionButton}
          onClick={handleShare}
        >
          <ShareNetwork className="size-5" weight="bold" />
          Поделиться
        </PublicProposalButton>
        <PublicProposalButton
          variant="ghost-white"
          className={styles.actionButton}
          onClick={() => window.open(branding.website, "_blank")}
        >
          <Globe className="size-6" weight="bold" />
          Наш сайт
        </PublicProposalButton>
      </div>
    </section>
  );
}
