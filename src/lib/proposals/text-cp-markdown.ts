import { generateId } from "@/lib/store-utils";
import type { TextCpSegment, TextCpSegmentType } from "@/types";
import { formatInlineTextToHtml } from "@/lib/proposals/text-cp-formatting";

export function createParsedSegment(type: TextCpSegmentType, order: number): TextCpSegment {
  const base = { id: generateId("tcs"), type, order };

  if (type === "heading") {
    return { ...base, content: { text: "", level: 2 } };
  }
  if (type === "bullet-list" || type === "numbered-list") {
    return { ...base, content: { items: [""] } };
  }
  return { ...base, content: { text: "" } };
}

export function parseMarkdownToTextCpSegments(markdown: string): TextCpSegment[] {
  const lines = markdown.split("\n");
  const segments: TextCpSegment[] = [];
  let order = 0;
  let paragraphLines: string[] = [];
  let bulletItems: string[] = [];
  let numberedItems: string[] = [];

  const flushParagraph = () => {
    const text = paragraphLines.join("\n").trim();
    if (text) {
      segments.push(createParsedSegment("paragraph", order++));
      segments[segments.length - 1].content = { text };
    }
    paragraphLines = [];
  };

  const flushBulletList = () => {
    if (bulletItems.length > 0) {
      const segment = createParsedSegment("bullet-list", order++);
      segment.content = { items: bulletItems };
      segments.push(segment);
      bulletItems = [];
    }
  };

  const flushNumberedList = () => {
    if (numberedItems.length > 0) {
      const segment = createParsedSegment("numbered-list", order++);
      segment.content = { items: numberedItems };
      segments.push(segment);
      numberedItems = [];
    }
  };

  const flushLists = () => {
    flushBulletList();
    flushNumberedList();
  };

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    const bulletMatch = line.match(/^[-*]\s+(.+)$/);
    const numberedMatch = line.match(/^\d+\.\s+(.+)$/);

    if (headingMatch) {
      flushParagraph();
      flushLists();
      const level = Math.min(3, headingMatch[1].length) as 1 | 2 | 3;
      const segment = createParsedSegment("heading", order++);
      segment.content = { text: headingMatch[2].trim(), level };
      segments.push(segment);
      continue;
    }

    if (bulletMatch) {
      flushParagraph();
      flushNumberedList();
      bulletItems.push(bulletMatch[1].trim());
      continue;
    }

    if (numberedMatch) {
      flushParagraph();
      flushBulletList();
      numberedItems.push(numberedMatch[1].trim());
      continue;
    }

    if ((bulletItems.length > 0 || numberedItems.length > 0) && line.trim() === "") {
      flushLists();
      continue;
    }

    if (line.trim() === "") {
      flushParagraph();
      continue;
    }

    flushLists();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushLists();

  return segments;
}

export function segmentsToMarkdown(segments: TextCpSegment[]): string {
  const sorted = [...segments].sort((a, b) => a.order - b.order);
  const parts: string[] = [];

  for (const segment of sorted) {
    if (segment.type === "heading") {
      const level = segment.content.level ?? 2;
      const text = segment.content.text?.trim() ?? "";
      if (text) parts.push(`${"#".repeat(level)} ${text}`);
      continue;
    }

    if (segment.type === "bullet-list") {
      const items = (segment.content.items ?? []).filter((item) => item.trim());
      if (items.length > 0) {
        parts.push(items.map((item) => `- ${item}`).join("\n"));
      }
      continue;
    }

    if (segment.type === "numbered-list") {
      const items = (segment.content.items ?? []).filter((item) => item.trim());
      if (items.length > 0) {
        parts.push(items.map((item, index) => `${index + 1}. ${item}`).join("\n"));
      }
      continue;
    }

    const text = segment.content.text?.trim() ?? "";
    if (text) parts.push(text);
  }

  return parts.join("\n\n");
}

function segmentToHtml(segment: TextCpSegment): string {
  if (segment.type === "heading") {
    const level = segment.content.level ?? 2;
    const tag = level === 1 ? "h1" : level === 3 ? "h3" : "h2";
    const text = segment.content.text ?? "";
    return `<${tag}>${formatInlineTextToHtml(text)}</${tag}>`;
  }

  if (segment.type === "bullet-list") {
    const items = segment.content.items ?? [];
    if (items.length === 0) return "";
    return `<ul>${items.map((item) => `<li>${formatInlineTextToHtml(item)}</li>`).join("")}</ul>`;
  }

  if (segment.type === "numbered-list") {
    const items = segment.content.items ?? [];
    if (items.length === 0) return "";
    return `<ol>${items.map((item) => `<li>${formatInlineTextToHtml(item)}</li>`).join("")}</ol>`;
  }

  const text = segment.content.text ?? "";
  if (!text.trim()) return "";
  return `<p>${formatInlineTextToHtml(text)}</p>`;
}

export function textCpMarkupToHtml(markdown: string): string {
  if (!markdown.trim()) return "";
  return parseMarkdownToTextCpSegments(markdown).map(segmentToHtml).filter(Boolean).join("");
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
    case "SPAN":
      return childText;
    default:
      return childText;
  }
}

function serializeListElement(element: HTMLElement, ordered: boolean): string {
  const items = Array.from(element.children).filter((child) => child.tagName === "LI");
  return items
    .map((item, index) => {
      const prefix = ordered ? `${index + 1}. ` : "- ";
      return `${prefix}${serializeInlineNode(item)}`;
    })
    .join("\n");
}

function serializeBlockElement(element: HTMLElement): string {
  const tag = element.tagName;

  if (tag === "H1") return `# ${serializeInlineNode(element)}`;
  if (tag === "H2") return `## ${serializeInlineNode(element)}`;
  if (tag === "H3") return `### ${serializeInlineNode(element)}`;
  if (tag === "UL") return serializeListElement(element, false);
  if (tag === "OL") return serializeListElement(element, true);
  if (tag === "P") return serializeInlineNode(element);
  if (tag === "DIV") {
    const blocks = Array.from(element.children).filter(
      (child) => child.nodeType === Node.ELEMENT_NODE
    ) as HTMLElement[];

    if (blocks.length === 0) {
      const text = serializeInlineNode(element).trim();
      return text;
    }

    return blocks.map(serializeBlockElement).filter(Boolean).join("\n\n");
  }

  return serializeInlineNode(element);
}

export function htmlToTextCpMarkup(html: string): string {
  if (!html || html === "<br>" || html === "<div><br></div>") {
    return "";
  }

  const container = document.createElement("div");
  container.innerHTML = html;

  const blocks = Array.from(container.children).filter(
    (child) => child.nodeType === Node.ELEMENT_NODE
  ) as HTMLElement[];

  if (blocks.length === 0) {
    const text = serializeInlineNode(container).trim();
    return text;
  }

  return blocks
    .map(serializeBlockElement)
    .filter(Boolean)
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
