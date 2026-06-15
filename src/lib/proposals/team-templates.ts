import type { ProposalType } from "@/types";

/** Stable employee ids used in seed data and team templates */
export const EMPLOYEE_IDS = {
  designer: "emp-1",
  leadKamyak: "emp-2",
  leadZhukovsky: "emp-3",
  projectManager: "emp-4",
  operationsDirector: "emp-5",
  founder: "emp-6",
  developerZykov: "emp-7",
  developerZalyubovin: "emp-8",
  developerExtra: "emp-9",
} as const;

const DESIGN_TEAM = [
  EMPLOYEE_IDS.designer,
  EMPLOYEE_IDS.projectManager,
  EMPLOYEE_IDS.operationsDirector,
  EMPLOYEE_IDS.founder,
] as const;

/** Default team member ids for proposal type (wizard step «Дополнительно») */
export function getTeamIdsForProposalType(type: ProposalType): string[] {
  switch (type) {
    case "design":
      return [...DESIGN_TEAM];
    case "design_development":
      return [...DESIGN_TEAM, EMPLOYEE_IDS.leadKamyak, EMPLOYEE_IDS.developerZykov];
    case "development":
      return [
        EMPLOYEE_IDS.leadKamyak,
        EMPLOYEE_IDS.projectManager,
        EMPLOYEE_IDS.operationsDirector,
        EMPLOYEE_IDS.founder,
        EMPLOYEE_IDS.developerZykov,
      ];
    case "other":
      return getTeamIdsForProposalType("design_development");
  }
}
