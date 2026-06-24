import type { ContentBlock, Employee } from "@/types";

export function getTeamCombos(combos: ContentBlock[]): ContentBlock[] {
  return combos.filter((combo) => combo.type === "team");
}

export function resolveTeamComboMemberIds(combo: ContentBlock, employees: Employee[]): string[] {
  if (combo.cardIds && combo.cardIds.length > 0) {
    const validIds = new Set(employees.map((employee) => employee.id));
    return combo.cardIds.filter((id) => validIds.has(id));
  }

  const legacy = combo.defaultContent?.memberIds;
  if (Array.isArray(legacy)) {
    const validIds = new Set(employees.map((employee) => employee.id));
    return legacy.filter((id): id is string => typeof id === "string" && validIds.has(id));
  }

  return [];
}

export function getCombosUsingEmployee(employeeId: string, combos: ContentBlock[]): ContentBlock[] {
  return getTeamCombos(combos).filter((combo) => combo.cardIds?.includes(employeeId));
}

export function getTeamComboBadgeLabel(combo: ContentBlock): string {
  const count = combo.cardIds?.length ?? 0;
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} карточка`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${count} карточки`;
  return `${count} карточек`;
}

export function createEmptyTeamCombo(): Omit<ContentBlock, "id"> {
  return {
    name: "",
    type: "team",
    description: "",
    cardIds: [],
    defaultContent: {},
  };
}

export function getTeamComboLabels() {
  return {
    entity: "комбо",
    add: "Добавить комбо",
    createTitle: "Создание комбо",
    editTitle: "Редактирование комбо",
    nameLabel: "Название комбо",
    emptyMessage: (sectionTitle: string) =>
      `Нет комбо. Добавьте первое комбо для раздела «${sectionTitle}».`,
    savedCreate: "Комбо добавлено",
    savedUpdate: "Комбо обновлено",
    savedDelete: "Комбо удалено",
  };
}

export function getEmployeeDisplayTitle(employee: Employee): string {
  return employee.name || "Без имени";
}

export function getEmployeeDisplayDescription(employee: Employee): string {
  return employee.role || "—";
}
