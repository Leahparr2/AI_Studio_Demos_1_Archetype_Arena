
export enum EnvironmentType {
  TUNDRA = 'Frozen Tundra',
  CITY = 'Bustling Metropolis',
  OASIS = 'Desert Oasis',
  VOID = 'The Existential Void',
  COURT = 'Royal Court'
}

export interface Traits {
  agreeableness: number;
  openness: number;
  conscientiousness: number;
  extraversion: number;
  neuroticism: number;
}

export interface Character {
  id: string;
  name: string;
  bookTitle: string;
  archetype: string;
  personalityType: string;
  traits: Traits;
  description: string;
  color: string;
  position?: { x: number; y: number };
}

export interface SimulationStep {
  id: string;
  timestamp: number;
  characterIds: string[];
  environment: EnvironmentType;
  interactionSummary: string;
  impacts: {
    characterId: string;
    traitChanges: Partial<Traits>;
    relationshipChange: number; // -10 to 10
  }[];
}

export interface Relationship {
  pair: [string, string]; // IDs
  affinity: number; // 0-100
  history: string[];
}
