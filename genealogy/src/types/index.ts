// ============================================
// ENUMS — Constantes TypeScript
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

// Labels lisibles pour l'UI
export const GenderLabel: Record<Gender, string> = {
  MALE: "Homme",
  FEMALE: "Femme",
  UNKNOWN: "Inconnu",
};

export const UnionTypeLabel: Record<UnionType, string> = {
  MARRIAGE: "Mariage",
  PARTNERSHIP: "Union libre / PACS",
  UNKNOWN: "Inconnu",
};

export const ChildTypeLabel: Record<ChildType, string> = {
  BIOLOGICAL: "Biologique",
  ADOPTED: "Adopté(e)",
  FOSTER: "Accueilli(e)",
  UNKNOWN: "Inconnu",
};

export const EventTypeLabel: Record<EventType, string> = {
  BIRTH: "Naissance",
  DEATH: "Décès",
  BAPTISM: "Baptême",
  BURIAL: "Sépulture",
  MARRIAGE: "Mariage",
  DIVORCE: "Divorce",
  CENSUS: "Recensement",
  IMMIGRATION: "Immigration",
  EMIGRATION: "Émigration",
  MILITARY: "Service militaire",
  EDUCATION: "Éducation",
  OCCUPATION: "Profession",
  RESIDENCE: "Résidence",
  OTHER: "Autre",
};

export const EventTypeIcon: Record<EventType, string> = {
  BIRTH: "👶",
  DEATH: "✝️",
  BAPTISM: "💧",
  BURIAL: "⚰️",
  MARRIAGE: "💍",
  DIVORCE: "💔",
  CENSUS: "📋",
  IMMIGRATION: "🛬",
  EMIGRATION: "🛫",
  MILITARY: "🎖️",
  EDUCATION: "🎓",
  OCCUPATION: "💼",
  RESIDENCE: "🏠",
  OTHER: "📌",
};

// ============================================
// TYPES ENTITÉS — Ce que la base de données contient
// ============================================

/** Personne telle que stockée en base */
export interface Person {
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
  notes: string | null;
  photoUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Version résumée d'une personne (pour listes, sélecteurs, nœuds d'arbre) */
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

/** Personne avec toutes ses relations chargées */
export interface PersonFull extends Person {
  familiesAsHusband: FamilyWithRelations[];
  familiesAsWife: FamilyWithRelations[];
  childInFamilies: FamilyChildWithFamily[];
  events: EventData[];
}

/** Famille telle que stockée en base */
export interface Family {
  id: string;
  husbandId: string | null;
  wifeId: string | null;
  marriageDate: string | null;
  marriagePlace: string | null;
  divorceDate: string | null;
  unionType: UnionType;
  createdAt: string;
  updatedAt: string;
}

/** Famille avec les relations (partenaires + enfants) chargées */
export interface FamilyWithRelations extends Family {
  husband: PersonSummary | null;
  wife: PersonSummary | null;
  children: FamilyChildWithPerson[];
}

/** Lien enfant-famille avec les données de la personne */
export interface FamilyChildWithPerson {
  id: string;
  familyId: string;
  personId: string;
  birthOrder: number;
  childType: ChildType;
  person: PersonSummary;
}

/** Lien enfant-famille avec les données de la famille */
export interface FamilyChildWithFamily {
  id: string;
  familyId: string;
  personId: string;
  birthOrder: number;
  childType: ChildType;
  family: FamilyWithRelations;
}

/** Événement de vie */
export interface EventData {
  id: string;
  personId: string;
  type: EventType;
  date: string | null;
  place: string | null;
  description: string | null;
  createdAt: string;
}

/** Source / Document */
export interface Source {
  id: string;
  title: string;
  type: string | null;
  date: string | null;
  repository: string | null;
  url: string | null;
  filePath: string | null;
  notes: string | null;
  createdAt: string;
}

// ============================================
// TYPES FORMULAIRES — Création et mise à jour
// ============================================

/** Données pour créer une personne */
export interface PersonCreateInput {
  firstName: string;
  lastName: string;
  birthName?: string | null;
  gender: Gender;
  birthDate?: string | null;
  birthPlace?: string | null;
  deathDate?: string | null;
  deathPlace?: string | null;
  profession?: string | null;
  notes?: string | null;
  photoUrl?: string | null;
}

/** Données pour mettre à jour une personne (tous les champs optionnels) */
export type PersonUpdateInput = Partial<PersonCreateInput>;

/** Données pour créer une famille */
export interface FamilyCreateInput {
  husbandId?: string | null;
  wifeId?: string | null;
  marriageDate?: string | null;
  marriagePlace?: string | null;
  divorceDate?: string | null;
  unionType: UnionType;
  children?: FamilyChildInput[];
}

/** Données pour mettre à jour une famille */
export type FamilyUpdateInput = Partial<FamilyCreateInput>;

/** Données d'un enfant dans le formulaire famille */
export interface FamilyChildInput {
  personId: string;
  birthOrder: number;
  childType: ChildType;
}

/** Données pour créer un événement */
export interface EventCreateInput {
  personId: string;
  type: EventType;
  date?: string | null;
  place?: string | null;
  description?: string | null;
}

/** Données pour mettre à jour un événement */
export type EventUpdateInput = Partial<Omit<EventCreateInput, "personId">>;

/** Données pour créer une source */
export interface SourceCreateInput {
  title: string;
  type?: string | null;
  date?: string | null;
  repository?: string | null;
  url?: string | null;
  filePath?: string | null;
  notes?: string | null;
}

// ============================================
// TYPES API — Réponses standardisées
// ============================================

/** Réponse API réussie avec une seule entité */
export interface ApiResponse<T> {
  data: T;
}

/** Réponse API réussie avec pagination */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationInfo;
}

/** Informations de pagination */
export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Réponse API en erreur */
export interface ApiError {
  error: string;
  status: number;
  details?: ValidationError[];
}

/** Détail d'une erreur de validation */
export interface ValidationError {
  field: string;
  message: string;
}

/** Réponse de suppression */
export interface DeleteResponse {
  message: string;
  deletedId: string;
  cascaded?: {
    familyLinksRemoved?: number;
    childrenUnlinked?: number;
  };
}

/** Réponse de la liste de familles (pas de pagination pour le moment) */
export interface FamiliesListResponse {
  data: FamilyWithRelations[];
  total: number;
}

// ============================================
// TYPES ARBRE — React Flow
// ============================================

/** Données complètes de l'arbre pour React Flow */
export interface TreeData {
  nodes: TreeNode[];
  edges: TreeEdge[];
  rootPersonId: string;
  generations: {
    min: number; // ex: -3 (3 générations au-dessus)
    max: number; // ex: +2 (2 générations en dessous)
  };
}

/** Nœud de l'arbre (peut être une personne ou une famille/mariage) */
export interface TreeNode {
  id: string;
  type: "person" | "family";
  position: { x: number; y: number };
  data: PersonNodeData | FamilyNodeData;
}

/** Données d'un nœud personne */
export interface PersonNodeData {
  nodeType: "person";
  person: PersonSummary;
  generation: number;
  isRoot: boolean;
  isAlive: boolean;
}

/** Données d'un nœud famille (losange mariage) */
export interface FamilyNodeData {
  nodeType: "family";
  familyId: string;
  marriageDate: string | null;
  marriagePlace: string | null;
  unionType: UnionType;
  husbandId: string | null;
  wifeId: string | null;
}

/** Arête (lien) entre deux nœuds */
export interface TreeEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  type?: "default" | "smoothstep" | "step" | "straight";
  animated?: boolean;
  style?: {
    stroke?: string;
    strokeWidth?: number;
    strokeDasharray?: string;
  };
  label?: string;
}

/** Paramètres d'affichage de l'arbre */
export interface TreeDisplayOptions {
  rootPersonId: string;
  ancestorDepth: number;   // Combien de générations vers le haut (défaut: 3)
  descendantDepth: number; // Combien de générations vers le bas (défaut: 3)
  showPhotos: boolean;
  showDates: boolean;
  showPlaces: boolean;
  showProfessions: boolean;
  compactMode: boolean;
}

/** Constantes de positionnement de l'arbre */
export const TREE_LAYOUT = {
  NODE_WIDTH: 200,
  NODE_HEIGHT: 80,
  FAMILY_NODE_SIZE: 20,
  HORIZONTAL_GAP: 40,
  VERTICAL_GAP: 150,
  GENERATION_HEIGHT: 150,
} as const;

// ============================================
// TYPES CARTE — Leaflet
// ============================================

/** Marqueur sur la carte */
export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  type: "birth" | "death" | "marriage" | "event";
  personName: string;
  date: string | null;
  place: string;
  personId: string;
}

/** Filtres de la carte */
export interface MapFilters {
  showBirths: boolean;
  showDeaths: boolean;
  showMarriages: boolean;
  showEvents: boolean;
  dateFrom: string | null;
  dateTo: string | null;
}

// ============================================
// TYPES TIMELINE
// ============================================

/** Entrée de la timeline */
export interface TimelineEntry {
  id: string;
  personId: string;
  personName: string;
  gender: Gender;
  birthYear: number | null;
  deathYear: number | null;
  events: TimelineEvent[];
}

/** Événement sur la timeline */
export interface TimelineEvent {
  id: string;
  type: EventType;
  year: number;
  label: string;
  place: string | null;
}

// ============================================
// TYPES UTILITAIRES
// ============================================

/** Option pour les sélecteurs (select, combobox) */
export interface SelectOption {
  value: string;
  label: string;
}

/** Personne formatée comme option de sélecteur */
export interface PersonOption extends SelectOption {
  gender: Gender;
  birthDate: string | null;
  deathDate: string | null;
}

/** Paramètres de recherche/filtre pour la liste des personnes */
export interface PeopleFilters {
  search: string;
  gender: Gender | "all";
  status: "living" | "deceased" | "all";
  sort: "firstName" | "lastName" | "birthDate" | "createdAt";
  order: "asc" | "desc";
  page: number;
  limit: number;
}

/** État de chargement pour les hooks */
export interface LoadingState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

/** Résultat d'un calcul de parenté */
export interface RelationshipResult {
  personA: PersonSummary;
  personB: PersonSummary;
  relationship: string;        // "père", "cousin germain", etc.
  path: PersonSummary[];       // Chemin entre les deux personnes
  commonAncestors: PersonSummary[];
  distance: number;            // Nombre de liens
}

// ============================================
// TYPE GUARDS — Vérifications de types à l'exécution
// ============================================

export function isPersonNodeData(data: PersonNodeData | FamilyNodeData): data is PersonNodeData {
  return data.nodeType === "person";
}

export function isFamilyNodeData(data: PersonNodeData | FamilyNodeData): data is FamilyNodeData {
  return data.nodeType === "family";
}

export function isGender(value: string): value is Gender {
  return value === "MALE" || value === "FEMALE" || value === "UNKNOWN";
}

export function isUnionType(value: string): value is UnionType {
  return value === "MARRIAGE" || value === "PARTNERSHIP" || value === "UNKNOWN";
}

export function isEventType(value: string): value is EventType {
  return Object.values(EventType).includes(value as EventType);
}

export function isAlive(person: Pick<Person, "deathDate">): boolean {
  return person.deathDate === null;
}