"use client";

import Link from "next/link";
import { TelegramLogo } from "@phosphor-icons/react";
import { branding } from "@/config/branding";
import { PublicProposalButton } from "./public-proposal-button";
import { MakeDiffLogo } from "@/components/shared/makediff-logo";

const NAV_ITEMS = [
  { label: "Услуги", href: `${branding.website}/services` },
  { label: "Кейсы", href: `${branding.website}/cases` },
  { label: "О компании", href: `${branding.website}/about` },
];

export function PublicProposalHeader() {
  return (
    <header
      className="w-full print:hidden"
      style={{ boxShadow: "var(--cp-shadow-soft)" }}
    >
      <div className="public-proposal-shell flex items-center justify-between py-6">
        <Link href={branding.website} className="flex items-center no-underline">
          <MakeDiffLogo variant="full" className="h-7 md:h-8" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="cp-text-body font-medium tracking-tight text-[var(--cp-text)] no-underline transition-colors hover:text-[var(--cp-blue)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <PublicProposalButton
          variant="primary"
          className="hidden sm:inline-flex"
          onClick={() => window.open("https://t.me/makedifference", "_blank")}
        >
          <TelegramLogo className="size-5" weight="fill" />
          Написать в Telegram
        </PublicProposalButton>
      </div>
    </header>
  );
}
