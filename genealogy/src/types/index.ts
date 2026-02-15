// ============================================
// ENUMS sous forme de constantes TypeScript
// (SQLite ne supporte pas les enums Prisma nativement)
// ============================================

export const Gender = {
  MALE: "MALE",
  FEMALE: "FEMALE",
  UNKNOWN: "UNKNOWN",
} as const;
export type Gender = (typeof Gender)[keyof typeof Gender];

export const UnionType = {
  MARRIAGE: "MARRIAGE",
  PARTNERSHIP: "PARTNERSHIP",
  UNKNOWN: "UNKNOWN",
} as const;
export type UnionType = (typeof UnionType)[keyof typeof UnionType];

export const ChildType = {
  BIOLOGICAL: "BIOLOGICAL",
  ADOPTED: "ADOPTED",
  FOSTER: "FOSTER",
  UNKNOWN: "UNKNOWN",
} as const;
export type ChildType = (typeof ChildType)[keyof typeof ChildType];

export const EventType = {
  BIRTH: "BIRTH",
  DEATH: "DEATH",
  BAPTISM: "BAPTISM",
  BURIAL: "BURIAL",
  MARRIAGE: "MARRIAGE",
  DIVORCE: "DIVORCE",
  CENSUS: "CENSUS",
  IMMIGRATION: "IMMIGRATION",
  EMIGRATION: "EMIGRATION",
  MILITARY: "MILITARY",
  EDUCATION: "EDUCATION",
  OCCUPATION: "OCCUPATION",
  RESIDENCE: "RESIDENCE",
  OTHER: "OTHER",
} as const;
export type EventType = (typeof EventType)[keyof typeof EventType];

// ============================================
// TYPES DE DONNÉES (ce que l'API renvoie)
// ============================================

export interface PersonSummary {
  id: string;
  firstName: string;
  lastName: string;
  birthName: string | null;
  gender: Gender;
  birthDate: string | null;
  birthPlace: string | null;
  deathDate: string | null;
  deathPlace: string | null;
  profession: string | null;
  photoUrl: string | null;
}

export interface PersonFull extends PersonSummary {
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  familiesAsHusband: FamilyWithRelations[];
  familiesAsWife: FamilyWithRelations[];
  childInFamilies: {
    id: string;
    birthOrder: number;
    childType: ChildType;
    family: FamilyWithRelations;
  }[];
  events: EventData[];
}

export interface FamilyWithRelations {
  id: string;
  husbandId: string | null;
  wifeId: string | null;
  husband: PersonSummary | null;
  wife: PersonSummary | null;
  marriageDate: string | null;
  marriagePlace: string | null;
  divorceDate: string | null;
  unionType: UnionType;
  children: {
    id: string;
    birthOrder: number;
    childType: ChildType;
    person: PersonSummary;
  }[];
}

export interface EventData {
  id: string;
  personId: string;
  type: EventType;
  date: string | null;
  place: string | null;
  description: string | null;
}

// ============================================
// TYPES POUR L'ARBRE (React Flow)
// ============================================

export interface TreeNode {
  id: string;
  type: "person" | "family";
  data: PersonNodeData | FamilyNodeData;
  position: { x: number; y: number };
}

export interface PersonNodeData {
  person: PersonSummary;
  generation: number;
  isRoot: boolean;
}

export interface FamilyNodeData {
  family: {
    id: string;
    marriageDate: string | null;
    unionType: UnionType;
  };
}

export interface TreeEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
}

// ============================================
// TYPES POUR LES FORMULAIRES
// ============================================

export interface PersonFormData {
  firstName: string;
  lastName: string;
  birthName?: string;
  gender: Gender;
  birthDate?: string;
  birthPlace?: string;
  deathDate?: string;
  deathPlace?: string;
  profession?: string;
  notes?: string;
  photoUrl?: string;
}

export interface FamilyFormData {
  husbandId?: string;
  wifeId?: string;
  marriageDate?: string;
  marriagePlace?: string;
  divorceDate?: string;
  unionType: UnionType;
  childrenIds?: string[];
}