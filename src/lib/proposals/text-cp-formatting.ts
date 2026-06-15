export interface TextCpInlineFormat {
  id: "bold" | "italic" | "underline" | "strike";
  label: string;
  open: string;
  close: string;
  ariaLabel: string;
  command: "bold" | "italic" | "underline" | "strikeThrough";
}

export const TEXT_CP_INLINE_FORMATS: TextCpInlineFormat[] = [
  { id: "bold", label: "B", open: "**", close: "**", ariaLabel: "Жирный", command: "bold" },
  { id: "italic", label: "I", open: "*", close: "*", ariaLabel: "Курсив", command: "italic" },
  {
    id: "underline",
    label: "U",
    open: "++",
    close: "++",
    ariaLabel: "Подчёркивание",
    command: "underline",
  },
  {
    id: "strike",
    label: "S",
    open: "~~",
    close: "~~",
    ariaLabel: "Зачёркивание",
    command: "strikeThrough",
  },
];

export interface TextSelectionWrapResult {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}

export function wrapTextSelection(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  open: string,
  close: string,
  placeholder = "текст"
): TextSelectionWrapResult {
  const selected = value.slice(selectionStart, selectionEnd);
  const inner = selected || placeholder;
  const wrapped = `${open}${inner}${close}`;

  return {
    value: value.slice(0, selectionStart) + wrapped + value.slice(selectionEnd),
    selectionStart: selectionStart + open.length,
    selectionEnd: selectionStart + open.length + inner.length,
  };
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function formatInlineTextToHtml(text: string): string {
  return escapeHtml(text)
    .replace(/~~(.+?)~~/g, "<del>$1</del>")
    .replace(/\+\+(.+?)\+\+/g, "<u>$1</u>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br />");
}

function serializeInlineNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ?? "";
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return "";
  }

  const element = node as HTMLElement;
  const childText = Array.from(element.childNodes).map(serializeInlineNode).join("");

  switch (element.tagName) {
    case "STRONG":
    case "B":
      return `**${childText}**`;
    case "EM":
    case "I":
      return `*${childText}*`;
    case "U":
      return `++${childText}++`;
    case "DEL":
    case "S":
    case "STRIKE":
      return `~~${childText}~~`;
    case "BR":
      return "\n";
    case "DIV":
    case "P":
      return childText.endsWith("\n") ? childText : `${childText}\n`;
    case "SPAN":
      return childText;
    default:
      return childText;
  }
}

export function htmlToInlineMarkup(html: string): string {
  if (!html || html === "<br>" || html === "<div><br></div>") {
    return "";
  }

  const container = document.createElement("div");
  container.innerHTML = html;
  return serializeInlineNode(container).replace(/\n+$/, "");
}

export function isLegacyMarkdownTextCpBlock(type: string): boolean {
  return type === "markdown";
}

export function getHeadingPreviewClass(level: 1 | 2 | 3): string {
  if (level === 1) return "text-2xl font-bold tracking-tight text-[var(--text-primary)]";
  if (level === 3) return "text-base font-semibold text-[var(--text-primary)]";
  return "text-xl font-semibold tracking-tight text-[var(--text-primary)]";
}
