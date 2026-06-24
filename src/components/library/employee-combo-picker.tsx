"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Employee } from "@/types";
import {
  getEmployeeDisplayDescription,
  getEmployeeDisplayTitle,
} from "@/lib/library/team-combo";
import type { ComboCardPickerPart } from "@/components/library/combo-dialog-layout";
import { COMBO_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { EmployeeAvatar } from "@/components/library/employee-avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { cn } from "@/lib/utils";
import { DotsSixVertical, Trash } from "@phosphor-icons/react";

interface EmployeeComboPickerProps {
  employees: Employee[];
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
  className?: string;
  part?: ComboCardPickerPart;
}

function SortableSelectedEmployee({
  employee,
  onRemove,
}: {
  employee: Employee;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: employee.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-start gap-2 rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-white p-3"
    >
      <button
        type="button"
        className="cursor-grab touch-none pt-0.5 text-[var(--text-secondary)] hover:text-[var(--accent-blue)]"
        {...attributes}
        {...listeners}
      >
        <DotsSixVertical className="size-5" />
      </button>
      <EmployeeAvatar employee={employee} size="sm" className="shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-[var(--text-primary)]">
          {getEmployeeDisplayTitle(employee)}
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
          {getEmployeeDisplayDescription(employee)}
        </p>
      </div>
      <button
        type="button"
        aria-label="Убрать из комбо"
        className="shrink-0 rounded-[var(--radius-control)] p-1 text-[var(--text-secondary)] transition-colors hover:bg-[var(--error-bg)] hover:text-[var(--error)]"
        onClick={onRemove}
      >
        <Trash size={16} />
      </button>
    </div>
  );
}

function useEmployeeComboPicker({
  employees,
  selectedIds,
  onChange,
}: Pick<EmployeeComboPickerProps, "employees" | "selectedIds" | "onChange">) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const activeEmployees = employees.filter((employee) => employee.active !== false);
  const selectedEmployees = selectedIds
    .map((id) => activeEmployees.find((employee) => employee.id === id))
    .filter((employee): employee is Employee => !!employee);

  const toggleEmployee = (employeeId: string, checked: boolean) => {
    if (checked) {
      onChange([...selectedIds, employeeId]);
      return;
    }
    onChange(selectedIds.filter((id) => id !== employeeId));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = selectedIds.indexOf(String(active.id));
    const newIndex = selectedIds.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;

    onChange(arrayMove(selectedIds, oldIndex, newIndex));
  };

  return { sensors, activeEmployees, selectedEmployees, toggleEmployee, handleDragEnd };
}

function EmployeeComboSelection({
  activeEmployees,
  selectedIds,
  toggleEmployee,
  splitLayout,
  className,
}: {
  activeEmployees: Employee[];
  selectedIds: string[];
  toggleEmployee: (employeeId: string, checked: boolean) => void;
  splitLayout: boolean;
  className?: string;
}) {
  if (activeEmployees.length === 0) {
    return (
      <p className="rounded-[var(--radius-control)] bg-[var(--base-blue)] px-3 py-2 text-sm text-[var(--text-secondary)]">
        Сначала создайте карточки сотрудников — из них собираются комбо.
      </p>
    );
  }

  return (
    <div className={cn("space-y-2", splitLayout && "flex min-h-0 flex-1 flex-col", className)}>
      <FormField label="Выберите карточки для комбо" hint={COMBO_FIELD_HINTS.cardSelection}>
        <div
          className={cn(
            "space-y-2 overflow-y-auto rounded-[var(--radius-control)] border border-[var(--border-custom)] p-3",
            splitLayout ? "min-h-0 flex-1" : "max-h-48"
          )}
        >
          {activeEmployees.map((employee) => {
            const checked = selectedIds.includes(employee.id);
            return (
              <label
                key={employee.id}
                className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] px-1 py-1.5 hover:bg-[var(--base-blue)]/40"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={(value) => toggleEmployee(employee.id, value === true)}
                />
                <EmployeeAvatar employee={employee} size="sm" className="shrink-0" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-[var(--text-primary)]">
                    {getEmployeeDisplayTitle(employee)}
                  </span>
                  <span className="block text-xs text-[var(--text-secondary)]">
                    {getEmployeeDisplayDescription(employee)}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </FormField>
    </div>
  );
}

function EmployeeComboOrder({
  selectedIds,
  selectedEmployees,
  sensors,
  toggleEmployee,
  handleDragEnd,
  splitLayout,
  className,
}: {
  selectedIds: string[];
  selectedEmployees: Employee[];
  sensors: ReturnType<typeof useSensors>;
  toggleEmployee: (employeeId: string, checked: boolean) => void;
  handleDragEnd: (event: DragEndEvent) => void;
  splitLayout: boolean;
  className?: string;
}) {
  const emptyMessage = splitLayout
    ? "Отметьте карточки слева — они появятся здесь для изменения порядка."
    : "Отметьте карточки выше — они появятся здесь для изменения порядка.";

  return (
    <div className={cn("space-y-2", splitLayout && "flex min-h-0 flex-1 flex-col", className)}>
      <FormField label="Порядок карточек в комбо" hint={COMBO_FIELD_HINTS.cardOrder}>
        {selectedEmployees.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={selectedIds} strategy={verticalListSortingStrategy}>
              <div
                className={cn(
                  "space-y-2 overflow-y-auto pr-1",
                  splitLayout ? "min-h-0 flex-1" : "max-h-56"
                )}
              >
                {selectedEmployees.map((employee) => (
                  <SortableSelectedEmployee
                    key={employee.id}
                    employee={employee}
                    onRemove={() => toggleEmployee(employee.id, false)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <p
            className={cn(
              "rounded-[var(--radius-control)] border border-dashed border-[var(--border-custom)] px-3 py-4 text-sm text-[var(--text-secondary)]",
              splitLayout && "min-h-0 flex-1"
            )}
          >
            {emptyMessage}
          </p>
        )}
      </FormField>
    </div>
  );
}

export function EmployeeComboPicker({
  employees,
  selectedIds,
  onChange,
  className,
  part = "all",
}: EmployeeComboPickerProps) {
  const { sensors, activeEmployees, selectedEmployees, toggleEmployee, handleDragEnd } =
    useEmployeeComboPicker({ employees, selectedIds, onChange });

  const splitLayout = part !== "all";

  if (part === "selection") {
    return (
      <EmployeeComboSelection
        activeEmployees={activeEmployees}
        selectedIds={selectedIds}
        toggleEmployee={toggleEmployee}
        splitLayout={splitLayout}
        className={className}
      />
    );
  }

  if (part === "order") {
    return (
      <EmployeeComboOrder
        selectedIds={selectedIds}
        selectedEmployees={selectedEmployees}
        sensors={sensors}
        toggleEmployee={toggleEmployee}
        handleDragEnd={handleDragEnd}
        splitLayout={splitLayout}
        className={className}
      />
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <EmployeeComboSelection
        activeEmployees={activeEmployees}
        selectedIds={selectedIds}
        toggleEmployee={toggleEmployee}
        splitLayout={false}
      />
      <EmployeeComboOrder
        selectedIds={selectedIds}
        selectedEmployees={selectedEmployees}
        sensors={sensors}
        toggleEmployee={toggleEmployee}
        handleDragEnd={handleDragEnd}
        splitLayout={false}
      />
    </div>
  );
}
