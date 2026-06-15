"use client";

import { useEffect, useMemo } from "react";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { useShallow } from "zustand/react/shallow";
import { useLibraryStore } from "@/stores/library-store";
import { getTeamIdsForProposalType } from "@/lib/proposals/team-templates";
import { resolveWizardPricingStages } from "@/lib/proposals/stage-blocks";
import { EmployeeAvatar } from "@/components/library/employee-avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { PaymentScheduleFields } from "@/components/proposals/wizard/payment-schedule-fields";
import { UsersThree, Briefcase, CreditCard } from "@phosphor-icons/react";

export function StepExtra() {
  const {
    mode,
    teamIds,
    caseIds,
    paymentScheduleFormat,
    workStartDate,
    customPaymentRows,
    stageBlocks,
    activeStageBlockId,
    stages,
    proposalType,
    setField,
  } = useWizardFields((s) => ({
    mode: s.mode,
    teamIds: s.teamIds,
    caseIds: s.caseIds,
    paymentScheduleFormat: s.paymentScheduleFormat,
    workStartDate: s.workStartDate,
    customPaymentRows: s.customPaymentRows,
    stageBlocks: s.stageBlocks,
    activeStageBlockId: s.activeStageBlockId,
    stages: s.stages,
    proposalType: s.proposalType,
    setField: s.setField,
  }));
  const { employees, cases } = useLibraryStore(
    useShallow((s) => ({
      employees: s.employees,
      cases: s.cases,
    }))
  );

  const isTemplate = mode === "template";
  const { allStages } = useMemo(
    () => resolveWizardPricingStages(stageBlocks, activeStageBlockId, stages),
    [stageBlocks, activeStageBlockId, stages]
  );

  useEffect(() => {
    if (teamIds.length === 0) {
      setField("teamIds", getTeamIdsForProposalType(proposalType));
    }
  }, [proposalType, setField, teamIds.length]);

  const toggleTeam = (id: string) => {
    const next = teamIds.includes(id) ? teamIds.filter((t) => t !== id) : [...teamIds, id];
    setField("teamIds", next);
  };

  const toggleCase = (id: string) => {
    const next = caseIds.includes(id) ? caseIds.filter((c) => c !== id) : [...caseIds, id];
    setField("caseIds", next);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Дополнительные блоки</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Команда, релевантные кейсы и график оплаты
        </p>
      </div>

      <Card className="border-none bg-[var(--base-blue)] shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <UsersThree className="size-5 text-[var(--accent-blue)]" />
            <CardTitle className="text-base">Команда проекта</CardTitle>
          </div>
          <CardDescription>Подставляется по типу проекта, можно изменить вручную</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {employees.map((emp) => (
            <label
              key={emp.id}
              className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] bg-white p-3 transition-colors hover:bg-white/90"
            >
              <Checkbox checked={teamIds.includes(emp.id)} onCheckedChange={() => toggleTeam(emp.id)} />
              <EmployeeAvatar employee={emp} size="sm" />
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{emp.name}</p>
                <p className="text-xs text-[var(--accent-blue)]">{emp.role}</p>
              </div>
            </label>
          ))}
        </CardContent>
      </Card>

      <Card className="border-none bg-[var(--base-blue)] shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Briefcase className="size-5 text-[var(--accent-blue)]" />
            <CardTitle className="text-base">Релевантные кейсы</CardTitle>
          </div>
          <CardDescription>Кейсы для демонстрации опыта</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {cases.map((c) => (
            <label
              key={c.id}
              className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] bg-white p-3 transition-colors hover:bg-white/90"
            >
              <Checkbox checked={caseIds.includes(c.id)} onCheckedChange={() => toggleCase(c.id)} />
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{c.title}</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{c.industry}</p>
              </div>
            </label>
          ))}
        </CardContent>
      </Card>

      <Card className="border-none bg-[var(--base-blue)] shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <CreditCard className="size-5 text-[var(--accent-blue)]" />
            <CardTitle className="text-base">График оплаты</CardTitle>
          </div>
          <CardDescription>
            {isTemplate
              ? "Формат графика по умолчанию для КП из этого шаблона"
              : "Укажите дату начала работ — таблица платежей рассчитается по этапам"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PaymentScheduleFields
            format={paymentScheduleFormat}
            workStartDate={workStartDate}
            customRows={customPaymentRows}
            stages={allStages}
            showWorkStartDate={!isTemplate}
            onFormatChange={(format) => setField("paymentScheduleFormat", format)}
            onWorkStartDateChange={(value) => setField("workStartDate", value)}
            onCustomRowsChange={(rows) => setField("customPaymentRows", rows)}
          />
          {!isTemplate && allStages.length === 0 && (
            <p className="mt-3 text-xs text-[var(--text-secondary)]">
              Добавьте этапы на предыдущем шаге — без них график 50/50 не рассчитается
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
