export interface ArticleMetadata {
  title: string;
  description: string;
  imageUrl?: string;
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function readMetaContent(html: string, property: string): string | undefined {
  const patterns = [
    new RegExp(`<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']+)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${property}["']`, "i"),
    new RegExp(`<meta[^>]+name=["']${property}["'][^>]+content=["']([^"']+)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+name=["']${property}["']`, "i"),
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) {
      return decodeHtmlEntities(match[1]);
    }
  }

  return undefined;
}

function readTitleTag(html: string): string | undefined {
  const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return match?.[1] ? decodeHtmlEntities(match[1]) : undefined;
}

function resolveAbsoluteUrl(value: string | undefined, pageUrl: URL): string | undefined {
  if (!value) return undefined;

  try {
    return new URL(value, pageUrl).toString();
  } catch {
    return undefined;
  }
}

export function isAllowedArticleUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function fetchArticleMetadata(url: string): Promise<ArticleMetadata> {
  if (!isAllowedArticleUrl(url)) {
    throw new Error("Invalid URL");
  }

  const response = await fetch(url, {
    headers: {
      "User-Agent": "MakeDiffSalesHub/1.0 (+https://makedifference.ru)",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch article: ${response.status}`);
  }

  const html = await response.text();
  const pageUrl = new URL(url);
  const title =
    readMetaContent(html, "og:title") ??
    readMetaContent(html, "twitter:title") ??
    readTitleTag(html) ??
    "";
  const description =
    readMetaContent(html, "og:description") ??
    readMetaContent(html, "description") ??
    readMetaContent(html, "twitter:description") ??
    "";
  const imageUrl = resolveAbsoluteUrl(
    readMetaContent(html, "og:image") ?? readMetaContent(html, "twitter:image"),
    pageUrl
  );

  if (!title && !description && !imageUrl) {
    throw new Error("Article metadata not found");
  }

  return {
    title,
    description,
    ...(imageUrl ? { imageUrl } : {}),
  };
}
