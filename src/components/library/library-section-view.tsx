"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CaretDown,
  DotsThree,
  PencilSimple,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { useLibraryStore } from "@/stores/library-store";
import {
  type CaseStudy,
  type Employee,
  type LibraryStage,
  type ProposalType,
  type ServiceTemplate,
} from "@/types";
import { normalizeServiceTemplate } from "@/lib/proposals/service-template";
import { getTemplateVariantCount } from "@/lib/proposals/template-variants";
import { getTemplateIcon } from "@/lib/proposals/template-icons";
import { formatCurrency } from "@/lib/format";
import { EmployeeAvatar } from "@/components/library/employee-avatar";
import { EmployeePhotoUpload } from "@/components/library/employee-photo-upload";
import { CasePhotoUpload } from "@/components/library/case-photo-upload";
import {
  DEFAULT_STAGE_FORM_COST,
  StageCostCalcFields,
} from "@/components/library/stage-cost-calc-fields";
import { finalizeLibraryStage, normalizeLibraryStage } from "@/lib/library/normalize-library-stage";
import { LIBRARY_TAB_LABELS, type LibrarySectionKey } from "@/components/library/library-sidebar-panel";
import { CASE_FIELD_HINTS, EMPLOYEE_FIELD_HINTS, STAGE_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const proposalTypeLabels: Record<ProposalType, string> = {
  design: "Дизайн",
  development: "Разработка",
  design_development: "Дизайн + разработка",
  other: "Другое",
};

const libraryDialogFieldClass = "space-y-2";
const libraryDialogFormClass = "space-y-5";

const libraryToolbarClass = "flex min-h-11 flex-wrap items-center justify-between gap-4";
const libraryActionButtonClass = "h-11 shrink-0 bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]";

interface LibrarySectionViewProps {
  section: LibrarySectionKey;
}

export function LibrarySectionView({ section }: LibrarySectionViewProps) {
  const router = useRouter();
  const store = useLibraryStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ section: LibrarySectionKey; id: string; name: string } | null>(null);
  const [editId, setEditId] = useState<string | null>(null);

  const [employeeForm, setEmployeeForm] = useState<Omit<Employee, "id" | "active">>({
    name: "",
    role: "",
    description: "",
    photo: undefined,
    stageTags: [],
  });

  const defaultStageForm = (): Omit<LibraryStage, "id"> => ({
    name: "",
    description: "",
    result: "",
    durationDays: 5,
    cost: 80_000,
    costCalcMode: "hourly",
    hourlyRate: DEFAULT_STAGE_FORM_COST.hourlyRate,
  });

  const [stageForm, setStageForm] = useState<Omit<LibraryStage, "id">>(defaultStageForm());

  const [expandedPaymentId, setExpandedPaymentId] = useState<string | null>(null);

  const [caseForm, setCaseForm] = useState<Omit<CaseStudy, "id" | "industry">>({
    title: "",
    description: "",
    type: "design_development",
    url: "",
    tags: [],
    image: "",
    awardRank: "",
    awardSubtitle: "",
  });

  const splitList = (value: string) =>
    value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const openCreate = () => {
    if (section === "templates") {
      router.push("/library/templates/new");
      return;
    }
    setEditId(null);
    if (section === "stages") {
      setStageForm(defaultStageForm());
    }
    setDialogOpen(true);
  };

  const openEditEmployee = (item: Employee) => {
    setEditId(item.id);
    setEmployeeForm({
      name: item.name,
      role: item.role,
      description: item.description,
      photo: item.photo,
      stageTags: item.stageTags,
    });
    setDialogOpen(true);
  };

  const openEditStage = (item: LibraryStage) => {
    setEditId(item.id);
    setStageForm(normalizeLibraryStage(item));
    setDialogOpen(true);
  };

  const openEditTemplate = (item: ServiceTemplate) => {
    router.push(`/library/templates/${item.id}/edit`);
  };

  const togglePaymentRow = (paymentId: string) => {
    setExpandedPaymentId((current) => (current === paymentId ? null : paymentId));
  };

  const openEditCase = (item: CaseStudy) => {
    setEditId(item.id);
    setCaseForm({
      title: item.title,
      description: item.description,
      type: item.type,
      url: item.url,
      tags: item.tags,
      image: item.image ?? "",
      awardRank: item.awardRank ?? "",
      awardSubtitle: item.awardSubtitle ?? "",
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    switch (section) {
      case "employees":
        if (editId) store.updateEmployee(editId, { ...employeeForm, active: true });
        else store.addEmployee({ ...employeeForm, active: true });
        break;
      case "stages": {
        const payload = finalizeLibraryStage({ id: editId ?? "new", ...stageForm });
        const stageData: Omit<LibraryStage, "id"> = {
          name: payload.name,
          description: payload.description,
          result: payload.result,
          durationDays: payload.durationDays,
          cost: payload.cost,
          costCalcMode: payload.costCalcMode,
          hourlyRate: payload.hourlyRate,
        };
        if (editId) store.updateStage(editId, stageData);
        else store.addStage(stageData);
        break;
      }
      case "cases":
        if (editId) store.updateCase(editId, { ...caseForm, image: caseForm.image || undefined });
        else store.addCase({ ...caseForm, image: caseForm.image || undefined });
        break;
    }
    setDialogOpen(false);
    setEditId(null);
    toast.success(editId ? "Запись обновлена" : "Запись добавлена");
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    switch (deleteTarget.section) {
      case "employees":
        store.deleteEmployee(deleteTarget.id);
        break;
      case "stages":
        store.deleteStage(deleteTarget.id);
        break;
      case "templates":
        store.deleteTemplate(deleteTarget.id);
        break;
      case "payments":
        store.deletePaymentSchedule(deleteTarget.id);
        break;
      case "cases":
        store.deleteCase(deleteTarget.id);
        break;
    }
    setDeleteTarget(null);
    toast.success("Запись удалена");
  };

  const renderActions = (id: string, name: string, onEdit: () => void, canDelete = true) => (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}>
        <DotsThree size={18} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onEdit}>
          <PencilSimple size={14} className="mr-2" />
          Редактировать
        </DropdownMenuItem>
        {canDelete ? (
          <DropdownMenuItem
            className="text-[var(--error)]"
            onClick={() => setDeleteTarget({ section, id, name })}
          >
            <Trash size={14} className="mr-2" />
            Удалить
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const showAddButton = section !== "payments";

  return (
    <div className="space-y-6">
      <div className={libraryToolbarClass}>
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">{LIBRARY_TAB_LABELS[section]}</h2>
        </div>
        {showAddButton ? (
          <Button className={libraryActionButtonClass} onClick={openCreate}>
            <Plus size={18} weight="bold" className="mr-1.5" />
            Добавить
          </Button>
        ) : null}
      </div>

      {section === "employees" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {store.employees.map((emp) => (
            <div key={emp.id} className="app-item app-item-elevated flex flex-col gap-3 p-4">
              <div className="flex items-start gap-3">
                <EmployeeAvatar employee={emp} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[var(--text-primary)]">{emp.name}</p>
                  <p className="mt-0.5 text-xs text-[var(--accent-blue)]">{emp.role}</p>
                </div>
                {renderActions(emp.id, emp.name, () => openEditEmployee(emp))}
              </div>
              <p className="line-clamp-2 text-xs text-[var(--text-secondary)]">{emp.description}</p>
            </div>
          ))}
        </div>
      )}

      {section === "stages" && (
        <div className="app-panel overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Название</TableHead>
                <TableHead>Срок</TableHead>
                <TableHead>Стоимость</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {store.stages.map((stage) => (
                <TableRow key={stage.id}>
                  <TableCell className="font-medium">{stage.name}</TableCell>
                  <TableCell>{stage.durationDays} раб. дн.</TableCell>
                  <TableCell>{formatCurrency(stage.cost)}</TableCell>
                  <TableCell>{renderActions(stage.id, stage.name, () => openEditStage(stage))}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {section === "templates" && (
        <div className="app-panel overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Название</TableHead>
                <TableHead>Тип</TableHead>
                <TableHead>Вариантов</TableHead>
                <TableHead>Мин. стоимость</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {store.templates.map((tpl) => {
                const normalized = normalizeServiceTemplate(tpl);
                const TemplateIcon = getTemplateIcon(normalized.icon);
                const variantCount = getTemplateVariantCount(normalized);
                return (
                  <TableRow key={tpl.id}>
                    <TableCell className="font-medium">
                      <span className="flex items-center gap-2">
                        <TemplateIcon className="size-4 shrink-0 text-[var(--accent-blue)]" weight="duotone" />
                        {normalized.name}
                      </span>
                    </TableCell>
                    <TableCell>{proposalTypeLabels[normalized.type]}</TableCell>
                    <TableCell>{variantCount > 0 ? variantCount : "—"}</TableCell>
                    <TableCell>{normalized.minCost > 0 ? formatCurrency(normalized.minCost) : "—"}</TableCell>
                    <TableCell>{renderActions(tpl.id, normalized.name, () => openEditTemplate(tpl))}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {section === "payments" && (
        <div className="grid gap-3">
          {store.paymentSchedules.map((pay) => {
            const isExpanded = expandedPaymentId === pay.id;

            return (
              <div key={pay.id} className="app-item app-item-elevated overflow-hidden">
                <button
                  type="button"
                  className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-[var(--base-blue)]/40"
                  aria-expanded={isExpanded}
                  onClick={() => togglePaymentRow(pay.id)}
                >
                  <CaretDown
                    size={14}
                    className={cn(
                      "mt-1 shrink-0 text-[var(--text-secondary)] transition-transform",
                      isExpanded && "rotate-180"
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[var(--text-primary)]">{pay.name}</p>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{pay.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[var(--base-blue)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]">
                    {pay.items.length} плат.
                  </span>
                </button>

                {isExpanded ? (
                  <div className="border-t border-[var(--border-custom)] bg-[var(--base-blue)]/50 px-4 py-4">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-20">%</TableHead>
                          <TableHead>Момент</TableHead>
                          <TableHead>Условия</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pay.items.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{item.percent}%</TableCell>
                            <TableCell>{item.moment || "—"}</TableCell>
                            <TableCell>{item.conditions || "—"}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {section === "cases" && (
        <div className="app-panel overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Фото</TableHead>
                <TableHead>Название</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {store.cases.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex h-10 w-14 items-center justify-center overflow-hidden rounded-md border border-[var(--border-custom)] bg-[var(--base-blue)]">
                      {item.image ? (
                        <img src={item.image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-[10px] text-[var(--text-secondary)]">—</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{item.title}</TableCell>
                  <TableCell>{renderActions(item.id, item.title, () => openEditCase(item))}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] gap-6 overflow-y-auto p-6 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {section === "stages"
                ? editId
                  ? "Редактирование этапа"
                  : "Создание этапа"
                : section === "employees"
                  ? editId
                    ? "Редактирование сотрудника"
                    : "Создание сотрудника"
                  : `${editId ? "Редактирование" : "Новая запись"} — ${LIBRARY_TAB_LABELS[section]}`}
            </DialogTitle>
          </DialogHeader>

          {section === "employees" && (
            <div className={libraryDialogFormClass}>
              <EmployeePhotoUpload
                name={employeeForm.name || "Сотрудник"}
                value={employeeForm.photo}
                onChange={(photo) => setEmployeeForm({ ...employeeForm, photo })}
                onUploaded={({ src, fileName }) =>
                  store.addMediaAsset({ name: employeeForm.name.trim() || fileName, src })
                }
              />
              <FormField label="Имя фамилия" hint={EMPLOYEE_FIELD_HINTS.name} className={libraryDialogFieldClass}>
                <Input value={employeeForm.name} onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })} />
              </FormField>
              <FormField label="Роль" hint={EMPLOYEE_FIELD_HINTS.role} className={libraryDialogFieldClass}>
                <Input value={employeeForm.role} onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value })} />
              </FormField>
              <FormField label="Описание" hint={EMPLOYEE_FIELD_HINTS.description} className={libraryDialogFieldClass}>
                <Textarea
                  value={employeeForm.description}
                  onChange={(e) => setEmployeeForm({ ...employeeForm, description: e.target.value })}
                  className="min-h-28"
                />
              </FormField>
            </div>
          )}

          {section === "stages" && (
            <div className={libraryDialogFormClass}>
              <FormField label="Название" hint={STAGE_FIELD_HINTS.name} className={libraryDialogFieldClass}>
                <Input
                  placeholder="UX-макеты"
                  value={stageForm.name}
                  onChange={(e) => setStageForm({ ...stageForm, name: e.target.value })}
                />
              </FormField>
              <FormField label="Описание" hint={STAGE_FIELD_HINTS.description} className={libraryDialogFieldClass}>
                <Textarea
                  placeholder="Wireframes, пользовательские сценарии и структура экранов"
                  value={stageForm.description}
                  onChange={(e) => setStageForm({ ...stageForm, description: e.target.value })}
                />
              </FormField>
              <FormField label="Результат" hint={STAGE_FIELD_HINTS.result} className={libraryDialogFieldClass}>
                <Textarea
                  placeholder="UX-макеты и карта экранов"
                  value={stageForm.result}
                  onChange={(e) => setStageForm({ ...stageForm, result: e.target.value })}
                  rows={2}
                />
              </FormField>
              <StageCostCalcFields
                durationDays={stageForm.durationDays}
                cost={stageForm.cost}
                costCalcMode={stageForm.costCalcMode ?? "custom"}
                hourlyRate={stageForm.hourlyRate ?? DEFAULT_STAGE_FORM_COST.hourlyRate}
                onDurationDaysChange={(durationDays) => setStageForm({ ...stageForm, durationDays })}
                onCostChange={(cost) => setStageForm({ ...stageForm, cost })}
                onCostCalcModeChange={(costCalcMode) => setStageForm({ ...stageForm, costCalcMode })}
                onHourlyRateChange={(hourlyRate) => setStageForm({ ...stageForm, hourlyRate })}
              />
            </div>
          )}

          {section === "cases" && (
            <div className={libraryDialogFormClass}>
              <FormField label="Название" hint={CASE_FIELD_HINTS.title} className={libraryDialogFieldClass}>
                <Input value={caseForm.title} onChange={(e) => setCaseForm({ ...caseForm, title: e.target.value })} />
              </FormField>
              <FormField label="Описание" hint={CASE_FIELD_HINTS.description} className={libraryDialogFieldClass}>
                <Textarea value={caseForm.description} onChange={(e) => setCaseForm({ ...caseForm, description: e.target.value })} />
              </FormField>
              <FormField label="URL" hint={CASE_FIELD_HINTS.url} className={libraryDialogFieldClass}>
                <Input value={caseForm.url} onChange={(e) => setCaseForm({ ...caseForm, url: e.target.value })} />
              </FormField>
              <CasePhotoUpload
                title={caseForm.title}
                value={caseForm.image}
                onChange={(image) => setCaseForm({ ...caseForm, image })}
                onUploaded={({ src, fileName }) =>
                  store.addMediaAsset({ name: caseForm.title.trim() || fileName, src })
                }
              />
              <FormField label="Награда (необязательно)" hint={`${CASE_FIELD_HINTS.awardRank} ${CASE_FIELD_HINTS.awardSubtitle}`} className={libraryDialogFieldClass}>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={caseForm.awardRank ?? ""}
                    onChange={(e) => setCaseForm({ ...caseForm, awardRank: e.target.value })}
                    placeholder="1 место"
                  />
                  <Input
                    value={caseForm.awardSubtitle ?? ""}
                    onChange={(e) => setCaseForm({ ...caseForm, awardSubtitle: e.target.value })}
                    placeholder="Workspace Digital Awards"
                  />
                </div>
              </FormField>
              <FormField label="Теги (через запятую)" hint={CASE_FIELD_HINTS.tags} className={libraryDialogFieldClass}>
                <Input value={caseForm.tags.join(", ")} onChange={(e) => setCaseForm({ ...caseForm, tags: splitList(e.target.value) })} />
              </FormField>
            </div>
          )}

          <DialogFooter className="-mx-6 -mb-6 p-6">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Отмена</Button>
            <Button className="bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]" onClick={handleSave}>
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить «{deleteTarget?.name}»?</AlertDialogTitle>
            <AlertDialogDescription>Запись будет удалена из библиотеки без возможности восстановления.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
