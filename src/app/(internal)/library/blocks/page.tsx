import { redirect } from "next/navigation";
import { getContentBlockSectionPath, LIBRARY_CONTENT_BLOCK_SECTION_TYPES } from "@/lib/library/content-block-routes";

export default function ContentBlocksIndexPage() {
  redirect(getContentBlockSectionPath(LIBRARY_CONTENT_BLOCK_SECTION_TYPES[0]));
}
