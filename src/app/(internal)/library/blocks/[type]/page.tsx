import { notFound } from "next/navigation";
import { ContentBlockTypeView } from "@/components/library/content-block-type-view";
import { parseContentBlockSectionType } from "@/lib/library/content-block-routes";

interface ContentBlockPageProps {
  params: Promise<{ type: string }>;
}

export default async function ContentBlockPage({ params }: ContentBlockPageProps) {
  const { type: slug } = await params;
  const type = parseContentBlockSectionType(slug);

  if (!type) {
    notFound();
  }

  return <ContentBlockTypeView type={type} />;
}
