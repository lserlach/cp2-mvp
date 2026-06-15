import type { ServiceTemplate } from "@/types";
import { normalizeServiceTemplate } from "@/lib/proposals/service-template";

/** Keep custom templates; sync seed templates from library defaults */
export function mergeTemplatesWithSeed(persisted: ServiceTemplate[], seed: ServiceTemplate[]): ServiceTemplate[] {
  const seedIds = new Set(seed.map((template) => template.id));
  const mergedSeed = seed.map((template) => {
    const existing = persisted.find((item) => item.id === template.id);
    return existing
      ? normalizeServiceTemplate({ ...template, ...existing, id: template.id })
      : template;
  });
  const customTemplates = persisted
    .filter((template) => !seedIds.has(template.id))
    .map((template) => normalizeServiceTemplate(template));

  return [...mergedSeed, ...customTemplates];
}
