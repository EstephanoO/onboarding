type ClientSeed = {
  id: string;
  status: string;
  politicalLevel?: string | null;
  politicalRole?: string | null;
  politicalParty?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  birthDate?: string | null;
  gender?: string | null;
  birthPlace?: string | null;
  residence?: string | null;
  primaryStrategy?: string | null;
  strategyCombination?: string | null;
  createdAt: string;
  lastUpdated?: string | null;
};

export const clients: ClientSeed[] = [
  {
    id: "isaac-escobedo-2026",
    status: "activo",
    politicalLevel: "PARLAMENTARIO",
    politicalRole: "diputado",
    politicalParty: "Juntos por la Juventud",
    firstName: "Isaac",
    lastName: "Escobedo",
    residence: "Lima, Peru",
    primaryStrategy: "RACIONAL",
    createdAt: "2026-01-16T10:30:00.000Z",
    lastUpdated: "2026-01-16T10:30:00.000Z",
  },
  {
    id: "guillermo-aliaga-2026",
    status: "activo",
    politicalLevel: "PARLAMENTARIO",
    politicalRole: "senador_nacional",
    politicalParty: "Partido Democratico Somos Peru",
    firstName: "Guillermo",
    lastName: "Aliaga",
    residence: "Lima, Peru",
    primaryStrategy: "EMOTIVA",
    createdAt: "2026-01-15T09:15:00.000Z",
    lastUpdated: "2026-01-15T09:15:00.000Z",
  },
  {
    id: "CLT_BUSTAMANTE",
    status: "activo",
    politicalLevel: "PARLAMENTARIO",
    politicalRole: "diputado",
    politicalParty: "Avanza Peru",
    firstName: "Bustamante",
    lastName: "Campana",
    residence: "Lima, Peru",
    primaryStrategy: "EMOTIVA",
    createdAt: "2026-01-17T08:45:00.000Z",
    lastUpdated: "2026-01-17T08:45:00.000Z",
  },
];
