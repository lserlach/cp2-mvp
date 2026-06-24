import type { CaseStudy, ContentBlock } from "@/types";

export function getCaseCombos(combos: ContentBlock[]): ContentBlock[] {
  return combos.filter((combo) => combo.type === "cases");
}

export function resolveCaseComboCaseIds(combo: ContentBlock, cases: CaseStudy[]): string[] {
  if (combo.cardIds && combo.cardIds.length > 0) {
    const validIds = new Set(cases.map((caseItem) => caseItem.id));
    return combo.cardIds.filter((id) => validIds.has(id));
  }

  const legacy = combo.defaultContent?.caseIds;
  if (Array.isArray(legacy)) {
    const validIds = new Set(cases.map((caseItem) => caseItem.id));
    return legacy.filter((id): id is string => typeof id === "string" && validIds.has(id));
  }

  return [];
}

export function getCombosUsingCase(caseId: string, combos: ContentBlock[]): ContentBlock[] {
  return getCaseCombos(combos).filter((combo) => combo.cardIds?.includes(caseId));
}

export function getCaseComboBadgeLabel(combo: ContentBlock): string {
  const count = combo.cardIds?.length ?? 0;
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} карточка`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${count} карточки`;
  return `${count} карточек`;
}

export function createEmptyCaseCombo(): Omit<ContentBlock, "id"> {
  return {
    name: "",
    type: "cases",
    description: "",
    cardIds: [],
    defaultContent: {},
  };
}

export function getCaseComboLabels() {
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

export function getCaseDisplayTitle(caseItem: CaseStudy): string {
  return caseItem.title || "Без названия";
}

export function getCaseDisplayDescription(caseItem: CaseStudy): string {
  return caseItem.description || "—";
}
