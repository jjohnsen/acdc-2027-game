export type Role =
  | "participant"
  | "team-lead"
  | "judge"
  | "organizer";

export interface Account {
  id: string;
  name: string;
  role: Role;
  teamId?: string;
  graphic?: string;
}

export const accounts: Account[] = [
  {
    id: "admin",
    name: "Admin",
    role: "organizer"
  },
  {
    id: "judge",
    name: "Judge",
    role: "judge"
  },
  {
    id: "lead",
    name: "Team Lead",
    role: "team-lead",
    teamId: "pikachu"
  },
  {
    id: "player",
    name: "Player",
    role: "participant",
    teamId: "pikachu"
  },
  {
    id: "jaj",
    name: "jaj",
    role: "participant",
    graphic: "jaj"
  }
];

export function getAccount(id: string) {
  return accounts.find(account => account.id === id);
}

export function hasRole(id: string, role: Role): boolean {
  return getAccount(id)?.role === role;
}
