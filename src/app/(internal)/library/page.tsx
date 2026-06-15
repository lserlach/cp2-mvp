"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  DotsThree,
  PencilSimple,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { useLibraryStore } from "@/stores/library-store";
import {
  BLOCK_TYPE_LABELS,
  type BlockType,
  type CaseStudy,
  type ContentBlock,
  type Employee,
  type LibraryStage,
  type PaymentSchedule,
  type PaymentScheduleItem,
  type ProposalType,
  type ServiceTemplate,
} from "@/types";
import { normalizeServiceTemplate, getTemplateStageCount } from "@/lib/proposals/service-template";
import { getTemplateVariantCount } from "@/lib/proposals/template-variants";
import { getTemplateIcon } from "@/lib/proposals/template-icons";
import { formatCurrency } from "@/lib/format";
import { EmployeeAvatar } from "@/components/library/employee-avatar";
import { EmployeePhotoUpload } from "@/components/library/employee-photo-upload";
import { IncludedCardsEditor } from "@/components/proposals/wizard/included-cards-editor";
import { AwardsCardsEditor } from "@/components/proposals/wizard/awards-cards-editor";
import { resolveIncludedContent, getDefaultIncludedBlockContent } from "@/lib/proposals/included-content";
import { resolveAwardsContent, getDefaultAwardsBlockContent } from "@/lib/proposals/awards-content";
import {
  DEFAULT_STAGE_FORM_COST,
  StageCostCalcFields,
} from "@/components/library/stage-cost-calc-fields";
import { finalizeLibraryStage, normalizeLibraryStage } from "@/lib/library/normalize-library-stage";
import {
  LIBRARY_TAB_LABELS,
  LibrarySidebarPanel,
  type LibraryTabKey,
} from "@/components/library/library-sidebar-panel";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type TabKey = LibraryTabKey;

const tabLabels = LIBRARY_TAB_LABELS;

const proposalTypeLabels: Record<ProposalType, string> = {
  design: "Дизайн",
  development: "Разработка",
  design_development: "Дизайн + разработка",
  other: "Другое",
};

const libraryDialogFieldClass = "space-y-2";
const libraryDialogFormClass = "space-y-5";

export default function LibraryPage() {
  const router = useRouter();
  const store = useLibraryStore();
  const [activeTab, setActiveTab] = useState<TabKey>("employees");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ tab: TabKey; id: string; name: string } | null>(null);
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

  const [paymentForm, setPaymentForm] = useState<Omit<PaymentSchedule, "id">>({
    name: "",
    description: "",
    items: [{ percent: 50, moment: "", conditions: "" }],
  });

  const [caseForm, setCaseForm] = useState<Omit<CaseStudy, "id">>({
    title: "",
    description: "",
    type: "design_development",
    industry: "",
    url: "",
    tags: [],
    image: "",
    awardRank: "",
    awardSubtitle: "",
  });

  const [blockForm, setBlockForm] = useState<Omit<ContentBlock, "id">>({
    name: "",
    type: "text",
    description: "",
    defaultContent: { text: "" },
  });

  const splitList = (value: string) =>
    value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const openCreate = () => {
    if (activeTab === "templates") {
      router.push("/library/templates/new");
      return;
    }
    setEditId(null);
    if (activeTab === "stages") {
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

  const openEditPayment = (item: PaymentSchedule) => {
    setEditId(item.id);
    setPaymentForm({ name: item.name, description: item.description, items: [...item.items] });
    setDialogOpen(true);
  };

  const openEditCase = (item: CaseStudy) => {
    setEditId(item.id);
    setCaseForm({ ...item });
    setDialogOpen(true);
  };

  const openEditBlock = (item: ContentBlock) => {
    setEditId(item.id);
    setBlockForm({ ...item });
    setDialogOpen(true);
  };

  const handleSave = () => {
    switch (activeTab) {
      case "employees":
        if (editId) store.updateEmployee(editId, { ...employeeForm, active: true });
        else store.addEmployee({ ...employeeForm, active: true });
        break;
      case "stages": {
        const payload = finalizeLibraryStage({ id: editId ?? "new", ...stageForm });
        const { id: _id, ...stageData } = payload;
        if (editId) store.updateStage(editId, stageData);
        else store.addStage(stageData);
        break;
      }
      case "payments":
        if (editId) store.updatePaymentSchedule(editId, paymentForm);
        else store.addPaymentSchedule(paymentForm);
        break;
      case "cases":
        if (editId) store.updateCase(editId, caseForm);
        else store.addCase(caseForm);
        break;
      case "blocks":
        if (editId) store.updateContentBlock(editId, blockForm);
        else store.addContentBlock(blockForm);
        break;
    }
    setDialogOpen(false);
    setEditId(null);
    toast.success(editId ? "Запись обновлена" : "Запись добавлена");
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    switch (deleteTarget.tab) {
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
      case "blocks":
        store.deleteContentBlock(deleteTarget.id);
        break;
    }
    setDeleteTarget(null);
    toast.success("Запись удалена");
  };

  const updatePaymentItem = (index: number, field: keyof PaymentScheduleItem, value: string | number) => {
    setPaymentForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));
  };

  const renderActions = (tab: TabKey, id: string, name: string, onEdit: () => void) => (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}>
        <DotsThree size={18} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onEdit}>
          <PencilSimple size={14} className="mr-2" />
          Редактировать
        </DropdownMenuItem>
        <DropdownMenuItem className="text-[var(--error)]" onClick={() => setDeleteTarget({ tab, id, name })}>
          <Trash size={14} className="mr-2" />
          Удалить
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[var(--text-primary)]">Библиотека</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Справочники для сборки коммерческих предложений
          </p>
        </div>
        <Button
          className="bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)]"
          onClick={openCreate}
        >
          <Plus size={16} className="mr-1.5" />
          Добавить
        </Button>
      </div>

      <div className="app-panel flex min-h-[calc(100vh-11rem)] overflow-hidden p-0">
        <LibrarySidebarPanel activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="min-w-0 flex-1 overflow-y-auto p-4 md:p-6">
        {activeTab === "employees" && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {store.employees.map((emp) => (
              <div
                key={emp.id}
                className="app-item app-item-elevated flex flex-col gap-3 p-4"
              >
                <div className="flex items-start gap-3">
                  <EmployeeAvatar employee={emp} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[var(--text-primary)]">{emp.name}</p>
                    <p className="mt-0.5 text-xs text-[var(--accent-blue)]">{emp.role}</p>
                  </div>
                  {renderActions("employees", emp.id, emp.name, () => openEditEmployee(emp))}
                </div>
                <p className="line-clamp-2 text-xs text-[var(--text-secondary)]">{emp.description}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "stages" && (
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
                    <TableCell>{renderActions("stages", stage.id, stage.name, () => openEditStage(stage))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {activeTab === "templates" && (
          <div className="app-panel overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Название</TableHead>
                  <TableHead>Тип</TableHead>
                  <TableHead>Разделов</TableHead>
                  <TableHead>Этапов</TableHead>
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
                    <TableCell>{normalized.sections.filter((section) => section.enabled).length}</TableCell>
                    <TableCell>{getTemplateStageCount(normalized) || "—"}</TableCell>
                    <TableCell>{variantCount > 0 ? variantCount : "—"}</TableCell>
                    <TableCell>{normalized.minCost > 0 ? formatCurrency(normalized.minCost) : "—"}</TableCell>
                    <TableCell>{renderActions("templates", tpl.id, normalized.name, () => openEditTemplate(tpl))}</TableCell>
                  </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {activeTab === "payments" && (
          <div className="app-panel overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Название</TableHead>
                  <TableHead>Описание</TableHead>
                  <TableHead>Платежей</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {store.paymentSchedules.map((pay) => (
                  <TableRow key={pay.id}>
                    <TableCell className="font-medium">{pay.name}</TableCell>
                    <TableCell className="max-w-[280px] truncate text-sm">{pay.description}</TableCell>
                    <TableCell>{pay.items.length}</TableCell>
                    <TableCell>{renderActions("payments", pay.id, pay.name, () => openEditPayment(pay))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {activeTab === "cases" && (
          <div className="app-panel overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Название</TableHead>
                  <TableHead>Отрасль</TableHead>
                  <TableHead>Тип</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {store.cases.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.title}</TableCell>
                    <TableCell>{item.industry}</TableCell>
                    <TableCell>{item.type}</TableCell>
                    <TableCell>{renderActions("cases", item.id, item.title, () => openEditCase(item))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {activeTab === "blocks" && (
          <div className="app-panel overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Название</TableHead>
                  <TableHead>Тип блока</TableHead>
                  <TableHead>Описание</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {store.contentBlocks.map((block) => (
                  <TableRow key={block.id}>
                    <TableCell className="font-medium">{block.name}</TableCell>
                    <TableCell><Badge variant="outline">{block.type}</Badge></TableCell>
                    <TableCell className="max-w-[280px] truncate text-sm">{block.description}</TableCell>
                    <TableCell>{renderActions("blocks", block.id, block.name, () => openEditBlock(block))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] gap-6 overflow-y-auto p-6 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editId ? "Редактирование" : "Новая запись"} — {tabLabels[activeTab]}
            </DialogTitle>
          </DialogHeader>

          {activeTab === "employees" && (
            <div className={libraryDialogFormClass}>
              <div className={libraryDialogFieldClass}>
                <Label>Имя</Label>
                <Input value={employeeForm.name} onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })} />
              </div>
              <div className={libraryDialogFieldClass}>
                <Label>Роль</Label>
                <Input value={employeeForm.role} onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value })} />
              </div>
              <div className={libraryDialogFieldClass}>
                <Label>Описание</Label>
                <Textarea
                  value={employeeForm.description}
                  onChange={(e) => setEmployeeForm({ ...employeeForm, description: e.target.value })}
                  className="min-h-28"
                />
              </div>
              <EmployeePhotoUpload
                name={employeeForm.name || "Сотрудник"}
                value={employeeForm.photo}
                onChange={(photo) => setEmployeeForm({ ...employeeForm, photo })}
              />
            </div>
          )}

          {activeTab === "stages" && (
            <div className={libraryDialogFormClass}>
              <div className={libraryDialogFieldClass}>
                <Label>Название</Label>
                <Input value={stageForm.name} onChange={(e) => setStageForm({ ...stageForm, name: e.target.value })} />
              </div>
              <div className={libraryDialogFieldClass}>
                <Label>Описание</Label>
                <Textarea value={stageForm.description} onChange={(e) => setStageForm({ ...stageForm, description: e.target.value })} />
              </div>
              <div className={libraryDialogFieldClass}>
                <Label>Результат</Label>
                <Textarea value={stageForm.result} onChange={(e) => setStageForm({ ...stageForm, result: e.target.value })} rows={2} />
              </div>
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

          {activeTab === "payments" && (
            <div className={libraryDialogFormClass}>
              <div className={libraryDialogFieldClass}>
                <Label>Название</Label>
                <Input value={paymentForm.name} onChange={(e) => setPaymentForm({ ...paymentForm, name: e.target.value })} />
              </div>
              <div className={libraryDialogFieldClass}>
                <Label>Описание</Label>
                <Textarea value={paymentForm.description} onChange={(e) => setPaymentForm({ ...paymentForm, description: e.target.value })} />
              </div>
              {paymentForm.items.map((item, index) => (
                <div key={index} className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border-custom)] p-3">
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Платёж {index + 1}</p>
                  <div className={libraryDialogFieldClass}>
                    <Label>Процент</Label>
                    <Input type="number" placeholder="%" value={item.percent} onChange={(e) => updatePaymentItem(index, "percent", Number(e.target.value))} />
                  </div>
                  <div className={libraryDialogFieldClass}>
                    <Label>Момент</Label>
                    <Input placeholder="Момент" value={item.moment} onChange={(e) => updatePaymentItem(index, "moment", e.target.value)} />
                  </div>
                  <div className={libraryDialogFieldClass}>
                    <Label>Условия</Label>
                    <Input placeholder="Условия" value={item.conditions} onChange={(e) => updatePaymentItem(index, "conditions", e.target.value)} />
                  </div>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => setPaymentForm({ ...paymentForm, items: [...paymentForm.items, { percent: 0, moment: "", conditions: "" }] })}>
                Добавить платёж
              </Button>
            </div>
          )}

          {activeTab === "cases" && (
            <div className={libraryDialogFormClass}>
              <div className={libraryDialogFieldClass}>
                <Label>Название</Label>
                <Input value={caseForm.title} onChange={(e) => setCaseForm({ ...caseForm, title: e.target.value })} />
              </div>
              <div className={libraryDialogFieldClass}>
                <Label>Описание</Label>
                <Textarea value={caseForm.description} onChange={(e) => setCaseForm({ ...caseForm, description: e.target.value })} />
              </div>
              <div className={libraryDialogFieldClass}>
                <Label>Отрасль</Label>
                <Input value={caseForm.industry} onChange={(e) => setCaseForm({ ...caseForm, industry: e.target.value })} />
              </div>
              <div className={libraryDialogFieldClass}>
                <Label>URL</Label>
                <Input value={caseForm.url} onChange={(e) => setCaseForm({ ...caseForm, url: e.target.value })} />
              </div>
              <div className={libraryDialogFieldClass}>
                <Label>URL превью</Label>
                <Input
                  value={caseForm.image ?? ""}
                  onChange={(e) => setCaseForm({ ...caseForm, image: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div className={libraryDialogFieldClass}>
                <Label>Награда (необязательно)</Label>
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
              </div>
              <div className={libraryDialogFieldClass}>
                <Label>Теги (через запятую)</Label>
                <Input value={caseForm.tags.join(", ")} onChange={(e) => setCaseForm({ ...caseForm, tags: splitList(e.target.value) })} />
              </div>
            </div>
          )}

          {activeTab === "blocks" && (
            <div className={libraryDialogFormClass}>
              <div className={libraryDialogFieldClass}>
                <Label>Название</Label>
                <Input value={blockForm.name} onChange={(e) => setBlockForm({ ...blockForm, name: e.target.value })} />
              </div>
              <div className={libraryDialogFieldClass}>
                <Label>Описание</Label>
                <Textarea value={blockForm.description} onChange={(e) => setBlockForm({ ...blockForm, description: e.target.value })} />
              </div>
              <div className={libraryDialogFieldClass}>
                <Label>Тип блока</Label>
                <Select
                  value={blockForm.type}
                  onValueChange={(v) => {
                    if (!v) return;
                    const nextType = v as BlockType;
                    setBlockForm({
                      ...blockForm,
                      type: nextType,
                      defaultContent:
                        nextType === "included"
                          ? getDefaultIncludedBlockContent()
                          : nextType === "awards"
                            ? getDefaultAwardsBlockContent()
                            : nextType === "text"
                              ? { text: "" }
                              : blockForm.defaultContent,
                    });
                  }}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(["text", "benefits", "guarantees", "awards", "articles", "why-us", "included", "contacts", "custom"] as BlockType[]).map((t) => (
                      <SelectItem key={t} value={t}>{BLOCK_TYPE_LABELS[t]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {blockForm.type === "included" ? (
                <div className={libraryDialogFieldClass}>
                  <Label>Карточки</Label>
                  <IncludedCardsEditor
                    cards={resolveIncludedContent(blockForm.defaultContent).cards}
                    onChange={(cards) =>
                      setBlockForm({
                        ...blockForm,
                        defaultContent: { cards },
                      })
                    }
                  />
                </div>
              ) : blockForm.type === "awards" ? (
                <div className={libraryDialogFieldClass}>
                  <Label>Награды</Label>
                  <AwardsCardsEditor
                    cards={resolveAwardsContent(blockForm.defaultContent).cards}
                    onChange={(cards) =>
                      setBlockForm({
                        ...blockForm,
                        defaultContent: { cards },
                      })
                    }
                  />
                </div>
              ) : (
                <div className={libraryDialogFieldClass}>
                  <Label>Текст по умолчанию</Label>
                  <Textarea value={(blockForm.defaultContent.text as string) ?? ""} onChange={(e) => setBlockForm({ ...blockForm, defaultContent: { text: e.target.value } })} />
                </div>
              )}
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
