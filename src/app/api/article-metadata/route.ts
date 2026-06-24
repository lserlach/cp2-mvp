import { NextResponse } from "next/server";
import { fetchArticleMetadata, isAllowedArticleUrl } from "@/lib/articles/fetch-article-metadata";

export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get("url")?.trim();

  if (!url || !isAllowedArticleUrl(url)) {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  try {
    const metadata = await fetchArticleMetadata(url);
    return NextResponse.json(metadata);
  } catch {
    return NextResponse.json({ error: "Failed to fetch article metadata" }, { status: 502 });
  }
}
