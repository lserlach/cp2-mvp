"use client";

import type { TextCpStructureBlock } from "@/types";
import { TextCpBlockEditor } from "./text-cp-block-editor";

interface TextCpStructureFieldsProps {
  blocks: TextCpStructureBlock[];
  onBlocksChange: (blocks: TextCpStructureBlock[]) => void;
}

export function TextCpStructureFields({ blocks, onBlocksChange }: TextCpStructureFieldsProps) {
  return <TextCpBlockEditor blocks={blocks} onChange={onBlocksChange} />;
}
