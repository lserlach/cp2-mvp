export const comboDialogClass =
  "flex h-[min(90vh,760px)] max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl";

export const comboDialogBodyClass = "grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-2";

export const comboDialogLeftClass =
  "min-h-0 overflow-y-auto border-b border-[var(--border-custom)] px-6 py-6 lg:border-b-0 lg:border-r";

export const comboDialogRightClass = "flex min-h-0 flex-col overflow-hidden px-6 py-6";

export type ComboCardPickerPart = "all" | "selection" | "order";
