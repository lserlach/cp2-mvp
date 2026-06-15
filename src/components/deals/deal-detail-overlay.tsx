"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  DealDetailView,
  type DealDetailTab,
} from "@/components/deals/deal-detail-view";

interface DealDetailOverlayProps {
  dealId: string | null;
  onClose: () => void;
}

function subscribeToClientMount() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

function DealDetailOverlayContent({
  dealId,
  onClose,
}: {
  dealId: string;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<DealDetailTab>("messages");

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-[var(--bg-main)]"
      role="dialog"
      aria-modal="true"
      aria-label="Карточка сделки"
    >
      <div className="flex shrink-0 items-center justify-end border-b border-[var(--border-custom)] bg-white px-4 py-2 md:px-6">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Закрыть"
        >
          <X size={20} />
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4 md:p-6">
        <DealDetailView
          dealId={dealId}
          variant="overlay"
          activeTab={activeTab}
          onTabChange={setActiveTab}
          showBackLink={false}
        />
      </div>
    </div>
  );
}

export function DealDetailOverlay({ dealId, onClose }: DealDetailOverlayProps) {
  const mounted = useSyncExternalStore(subscribeToClientMount, getClientSnapshot, getServerSnapshot);

  if (!mounted || !dealId) return null;

  return createPortal(
    <DealDetailOverlayContent key={dealId} dealId={dealId} onClose={onClose} />,
    document.body
  );
}
