"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useWizardStore } from "@/stores/proposal-wizard-store";
import { useProposalsStore } from "@/stores/proposals-store";
import { useDealsStore } from "@/stores/deals-store";
import { useDeal } from "@/hooks/use-deal-store-data";
import { formatCurrency } from "@/lib/format";
import { calcPricingTotals } from "@/lib/proposals/stage-pricing";
import { resolveWizardPricingStages, syncActiveBlockStages } from "@/lib/proposals/stage-blocks";
import type { ProposalDiscount } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getPublicProposalUrl } from "@/lib/proposal-url";
import { CheckCircle, Link as LinkIcon, RocketLaunch, PencilSimple } from "@phosphor-icons/react";

const CHECKLIST_LABELS: Record<string, string> = {
  text: "Тексты проверены",
  timeline: "Сроки согласованы",
  cost: "Стоимость подтверждена",
  payment: "График оплаты выбран",
  team: "Команда указана",
  cases: "Кейсы добавлены",
  contacts: "Контакты актуальны",
  link: "Ссылка проверена",
};

interface StepPublishProps {
  completedSteps: number[];
}

export function StepPublish({ completedSteps }: StepPublishProps) {
  const router = useRouter();
  const wizard = useWizardStore();
  const createProposal = useProposalsStore((s) => s.createProposal);
  const updateProposal = useProposalsStore((s) => s.updateProposal);
  const updateDeal = useDealsStore((s) => s.updateDeal);
  const deal = useDeal(wizard.dealId);

  const [publishOpen, setPublishOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const syncedBlocks = syncActiveBlockStages(wizard.stageBlocks, wizard.activeStageBlockId, wizard.stages);
  const { allStages, totalDays } = resolveWizardPricingStages(
    wizard.stageBlocks,
    wizard.activeStageBlockId,
    wizard.stages
  );
  const discount: ProposalDiscount | null =
    wizard.discountEnabled && wizard.discountValue > 0
      ? { type: wizard.discountType, value: wizard.discountValue }
      : null;
  const { subtotal: subtotalCost, total: totalCost } = calcPricingTotals(allStages, discount);
  const totalWeeks = Math.max(1, Math.round(totalDays / 5));

  const serializedStageBlocks = syncedBlocks.map((block) => ({
    id: block.id,
    name: block.name,
    description: block.description,
    stages: block.stages,
  }));

  const pricingFields = {
    subtotalCost,
    discount,
    totalCost,
    totalDurationDays: totalDays,
    totalDurationWeeks: totalWeeks,
    stageCostPrecision: wizard.stageCostPrecision,
    stageBlocks: serializedStageBlocks,
  };

  const allChecked = Object.values(wizard.checklist).every(Boolean);
  const proposalUrl = getPublicProposalUrl(wizard.slug || "draft");

  const toggleCheck = (key: string) => {
    wizard.setField("checklist", {
      ...wizard.checklist,
      [key]: !wizard.checklist[key],
    });
  };

  const handleSaveDraft = () => {
    const title = wizard.proposalTitle.trim() || deal?.projectName || "Новое КП";
    const clientName = deal?.clientName ?? "Клиент";

    let proposalId = wizard.proposalId;
    if (proposalId) {
      updateProposal(proposalId, {
        blocks: wizard.generatedBlocks,
        stages: allStages,
        teamIds: wizard.teamIds,
        caseIds: wizard.caseIds,
        paymentScheduleId: wizard.paymentScheduleId,
        paymentScheduleFormat: wizard.paymentScheduleFormat,
        workStartDate: wizard.workStartDate,
        ...pricingFields,
        type: wizard.proposalType,
        workFormat: wizard.workFormat,
        slug: wizard.slug,
        analysisFacts: wizard.analysisFacts,
        wizardCompletedSteps: completedSteps,
        status: "draft",
      });
    } else {
      proposalId = createProposal({
        dealId: wizard.dealId ?? undefined,
        title,
        clientName,
        blocks: wizard.generatedBlocks,
        stages: allStages,
        teamIds: wizard.teamIds,
        caseIds: wizard.caseIds,
        paymentScheduleId: wizard.paymentScheduleId,
        paymentScheduleFormat: wizard.paymentScheduleFormat,
        workStartDate: wizard.workStartDate,
        ...pricingFields,
        type: wizard.proposalType,
        workFormat: wizard.workFormat,
        slug: wizard.slug,
        analysisFacts: wizard.analysisFacts,
        wizardCompletedSteps: completedSteps,
      });
      wizard.setField("proposalId", proposalId);
    }

    if (wizard.dealId) {
      updateDeal(wizard.dealId, {
        proposalId,
        proposalStatus: "draft",
      });
    }

    toast.success("Черновик сохранён");
    router.push(`/proposals/${proposalId}/edit`);
  };

  const handlePublish = async () => {
    setPublishing(true);
    await new Promise((r) => setTimeout(r, 1200));

    const title = wizard.proposalTitle.trim() || deal?.projectName || "Новое КП";
    const clientName = deal?.clientName ?? "Клиент";

    let proposalId = wizard.proposalId;
    if (proposalId) {
      updateProposal(proposalId, {
        blocks: wizard.generatedBlocks,
        stages: allStages,
        teamIds: wizard.teamIds,
        caseIds: wizard.caseIds,
        paymentScheduleId: wizard.paymentScheduleId,
        paymentScheduleFormat: wizard.paymentScheduleFormat,
        workStartDate: wizard.workStartDate,
        ...pricingFields,
        type: wizard.proposalType,
        workFormat: wizard.workFormat,
        slug: wizard.slug,
        status: "published",
        publishedAt: new Date().toISOString(),
        wizardCompletedSteps: [...completedSteps, 8],
      });
    } else {
      proposalId = createProposal({
        dealId: wizard.dealId ?? undefined,
        title,
        clientName,
        blocks: wizard.generatedBlocks,
        stages: allStages,
        teamIds: wizard.teamIds,
        caseIds: wizard.caseIds,
        paymentScheduleId: wizard.paymentScheduleId,
        paymentScheduleFormat: wizard.paymentScheduleFormat,
        workStartDate: wizard.workStartDate,
        ...pricingFields,
        type: wizard.proposalType,
        workFormat: wizard.workFormat,
        slug: wizard.slug,
        status: "published",
        publishedAt: new Date().toISOString(),
        wizardCompletedSteps: [...completedSteps, 8],
      });
    }

    if (wizard.dealId) {
      updateDeal(wizard.dealId, {
        proposalId,
        proposalStatus: "published",
        proposalUrl,
      });
    }

    setPublishing(false);
    setPublishOpen(false);
    wizard.reset();
    toast.success("КП опубликовано");
    router.push(`/proposals/${proposalId}/edit`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Публикация</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Пройдите чеклист и опубликуйте коммерческое предложение
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Чеклист перед публикацией</CardTitle>
          <CardDescription>Отметьте все пункты для публикации</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {Object.entries(wizard.checklist).map(([key, checked]) => (
            <label
              key={key}
              className="app-item flex cursor-pointer items-center gap-3 px-3 py-2.5"
            >
              <Checkbox checked={checked} onCheckedChange={() => toggleCheck(key)} />
              <span className="text-sm text-[var(--text-primary)]">{CHECKLIST_LABELS[key]}</span>
              {checked && <CheckCircle className="ml-auto size-4 text-[var(--success)]" weight="fill" />}
            </label>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ссылка на КП</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            <LinkIcon className="size-4 text-[var(--accent-blue)]" />
            <Input
              value={wizard.slug}
              onChange={(e) => wizard.setField("slug", e.target.value)}
              placeholder="slug"
            />
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{proposalUrl}</p>
          <div className="flex flex-wrap gap-4 text-sm">
            <span>
              Стоимость: <strong>{formatCurrency(totalCost)}</strong>
            </span>
            <span>
              Срок: <strong>{totalDays} раб. дн.</strong>
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={handleSaveDraft}>
          <PencilSimple className="size-4" />
          Сохранить черновик
        </Button>
        <Button onClick={() => setPublishOpen(true)} disabled={!allChecked}>
          <RocketLaunch className="size-4" />
          Опубликовать
        </Button>
      </div>

      <Dialog open={publishOpen} onOpenChange={setPublishOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Опубликовать КП?</DialogTitle>
            <DialogDescription>
              КП станет доступно по ссылке {proposalUrl}. Клиент сможет просматривать и скачивать PDF.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPublishOpen(false)}>
              Отмена
            </Button>
            <Button onClick={() => void handlePublish()} disabled={publishing}>
              {publishing ? "Публикация…" : "Опубликовать"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
