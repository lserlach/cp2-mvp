import type { Employee } from "@/types";

/** Keep uploaded photos and custom employees; sync roster fields from seed */
export function mergeEmployeesWithSeed(persisted: Employee[], seed: Employee[]): Employee[] {
  const photoById = new Map(persisted.map((employee) => [employee.id, employee.photo]));
  const seedIds = new Set(seed.map((employee) => employee.id));

  const mergedSeed = seed.map((employee) => ({
    ...employee,
    photo: photoById.get(employee.id) || employee.photo,
  }));

  const customEmployees = persisted.filter((employee) => !seedIds.has(employee.id));

  return [...mergedSeed, ...customEmployees];
}
