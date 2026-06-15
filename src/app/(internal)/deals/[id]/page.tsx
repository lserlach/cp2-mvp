"use client";

import { Suspense, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  DealDetailView,
  DEAL_DETAIL_TABS,
  type DealDetailTab,
} from "@/components/deals/deal-detail-view";

function DealDetailContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const dealId = params.id as string;

  const tabParam = searchParams.get("tab");
  const fromDeals = searchParams.get("from") === "deals";
  const activeTab: DealDetailTab = DEAL_DETAIL_TABS.includes(tabParam as DealDetailTab)
    ? (tabParam as DealDetailTab)
    : "messages";

  const setTab = useCallback(
    (tab: DealDetailTab) => {
      const fromQuery = fromDeals ? "&from=deals" : "";
      router.push(`/deals/${dealId}?tab=${tab}${fromQuery}`, { scroll: false });
    },
    [router, dealId, fromDeals]
  );

  const handleClose = useCallback(() => {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  }, [router]);

  return (
    <DealDetailView
      dealId={dealId}
      activeTab={activeTab}
      onTabChange={setTab}
      variant="page"
      showBackLink={fromDeals}
      onClose={fromDeals ? undefined : handleClose}
    />
  );
}

export default function DealDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-[var(--text-secondary)]">
          Загрузка...
        </div>
      }
    >
      <DealDetailContent />
    </Suspense>
  );
}
