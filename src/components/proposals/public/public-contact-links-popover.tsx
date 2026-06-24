"use client";

import { useState } from "react";
import type { ContactCard } from "@/types";
import { getContactButtonLabel, getContactHref } from "@/lib/proposals/contacts-content";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PublicProposalButton } from "@/components/proposals/public/public-proposal-button";
import { ContactMethodIcon } from "@/components/proposals/public/contact-method-icon";
import styles from "./public-contact-links-popover.module.css";

interface PublicContactLinksPopoverProps {
  contacts: ContactCard[];
  className?: string;
}

function isExternalContact(icon: ContactCard["icon"]): boolean {
  return icon === "telegram" || icon === "max" || icon === "link";
}

export function PublicContactLinksPopover({ contacts, className }: PublicContactLinksPopoverProps) {
  const [open, setOpen] = useState(false);
  const visibleContacts = contacts.filter((contact) => contact.value.trim());

  if (visibleContacts.length === 0) {
    return null;
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={styles.triggerWrap}>
        <PopoverTrigger
          render={
            <PublicProposalButton variant="light" className={className} aria-expanded={open}>
              Связаться
            </PublicProposalButton>
          }
        />

        <PopoverContent
          side="top"
          align="center"
          sideOffset={-6}
          className="w-[var(--anchor-width)] gap-0 border border-[rgba(1,108,243,0.16)] bg-white p-0 shadow-[var(--cp-shadow-card)]"
        >
          <div className={styles.menu} role="menu" aria-label="Способы связи">
            {visibleContacts.map((contact) => (
              <a
                key={contact.id}
                href={getContactHref(contact)}
                role="menuitem"
                className={styles.link}
                {...(isExternalContact(contact.icon)
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                onClick={() => setOpen(false)}
              >
                <ContactMethodIcon icon={contact.icon} className={`${styles.linkIcon} size-5`} />
                <span className={styles.linkLabel}>
                  <span>{getContactButtonLabel(contact)}</span>
                  <span className={styles.linkChannel}>{contact.channel}</span>
                </span>
              </a>
            ))}
          </div>
        </PopoverContent>
      </div>
    </Popover>
  );
}
