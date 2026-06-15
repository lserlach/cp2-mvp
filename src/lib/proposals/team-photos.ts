/** Studio-style team portraits on a uniform light background (400×500) */
export const TEAM_PHOTOS = {
  "emp-1": "/team/emp-1.jpg",
  "emp-2": "/team/emp-2.jpg",
  "emp-3": "/team/emp-3.jpg",
  "emp-4": "/team/emp-4.jpg",
  "emp-5": "/team/emp-5.jpg",
  "emp-6": "/team/emp-6.jpg",
  "emp-7": "/team/emp-7.jpg",
  "emp-8": "/team/emp-8.jpg",
  "emp-9": "/team/emp-9.jpg",
} as const;

export function resolveTeamPhoto(employeeId: string, fallback?: string): string | undefined {
  return TEAM_PHOTOS[employeeId as keyof typeof TEAM_PHOTOS] ?? fallback;
}
