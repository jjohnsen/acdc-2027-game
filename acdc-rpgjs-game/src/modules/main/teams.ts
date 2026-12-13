export interface Team {
  id: string;
  name: string;
  color: string;
}

export const teams: Team[] = [
  {
    id: "pikachu",
    name: "Team Pikachu",
    color: "#FACC15"
  },
  {
    id: "bulbasaur",
    name: "Team Bulbasaur",
    color: "#22C55E"
  }
];

export function getTeam(id?: string) {
  console.log('Looking for team with id:', id)
  return teams.find(team => team.id === id);
}