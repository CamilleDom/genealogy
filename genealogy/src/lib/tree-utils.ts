import type { PersonSummary } from "@/types";

// ============================================
// CONSTANTES DE LAYOUT
// ============================================
export const LAYOUT = {
  NODE_WIDTH: 220,
  NODE_HEIGHT: 90,
  FAMILY_NODE_SIZE: 24,
  HORIZONTAL_GAP: 50,
  VERTICAL_GAP: 160,
  COUPLE_GAP: 30,
} as const;

// ============================================
// TYPES INTERNES
// ============================================
export interface TreePerson extends PersonSummary {
  generation: number;
}

export interface TreeFamily {
  id: string;
  husbandId: string | null;
  wifeId: string | null;
  husband: PersonSummary | null;
  wife: PersonSummary | null;
  marriageDate: string | null;
  marriagePlace: string | null;
  unionType: string;
  children: {
    id: string;
    personId: string;
    birthOrder: number;
    person: PersonSummary;
  }[];
}

export interface RawTreeData {
  persons: Map<string, TreePerson>;
  families: TreeFamily[];
  rootId: string;
}

export interface FlowNode {
  id: string;
  type: "person" | "family";
  position: { x: number; y: number };
  data: Record<string, unknown>;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  style?: Record<string, unknown>;
  animated?: boolean;
}

// ============================================
// ALGORITHME DE POSITIONNEMENT
// ============================================

interface LayoutNode {
  id: string;
  type: "person" | "family";
  generation: number;
  x: number;
  y: number;
  width: number;
  data: Record<string, unknown>;
}

interface LayoutResult {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export function calculateTreeLayout(rawData: RawTreeData): LayoutResult {
  const { persons, families, rootId } = rawData;
  const layoutNodes: LayoutNode[] = [];
  const edges: FlowEdge[] = [];
  const placedPersons = new Set<string>();
  const placedFamilies = new Set<string>();

  // Compteurs par génération pour le placement horizontal
  const generationCounters = new Map<number, number>();

  function getGenX(generation: number): number {
    const current = generationCounters.get(generation) ?? 0;
    generationCounters.set(generation, current + 1);
    return current * (LAYOUT.NODE_WIDTH + LAYOUT.HORIZONTAL_GAP);
  }

  function genY(generation: number): number {
    return generation * LAYOUT.VERTICAL_GAP;
  }

  // ============================================
  // 1. Placer les ancêtres (vers le haut, récursif)
  // ============================================
  function placeAncestors(personId: string, generation: number): number {
    if (placedPersons.has(personId)) {
      const existing = layoutNodes.find((n) => n.id === `person-${personId}`);
      return existing?.x ?? 0;
    }

    // Trouver la famille d'origine de cette personne
    const originFamily = families.find((f) =>
      f.children.some((c) => c.personId === personId)
    );

    if (!originFamily || generation < -5) {
      // Pas de parents connus ou limite atteinte — placer directement
      const x = getGenX(generation);
      placedPersons.add(personId);
      const person = persons.get(personId);
      if (person) {
        layoutNodes.push({
          id: `person-${personId}`,
          type: "person",
          generation,
          x,
          y: genY(generation),
          width: LAYOUT.NODE_WIDTH,
          data: {
            person,
            generation,
            isRoot: personId === rootId,
          },
        });
      }
      return x;
    }

    // Placer les parents d'abord (récursif)
    let fatherX = 0;
    let motherX = 0;
    let hasFather = false;
    let hasMother = false;

    if (originFamily.husbandId && persons.has(originFamily.husbandId)) {
      fatherX = placeAncestors(originFamily.husbandId, generation - 1);
      hasFather = true;
    }

    if (originFamily.wifeId && persons.has(originFamily.wifeId)) {
      motherX = placeAncestors(originFamily.wifeId, generation - 1);
      hasMother = true;
    }

    // Placer le nœud famille (losange mariage) entre les deux parents
    if (!placedFamilies.has(originFamily.id)) {
      let familyX: number;
      if (hasFather && hasMother) {
        familyX = (fatherX + motherX) / 2;
      } else if (hasFather) {
        familyX = fatherX;
      } else if (hasMother) {
        familyX = motherX;
      } else {
        familyX = getGenX(generation - 1);
      }

      const familyNodeId = `family-${originFamily.id}`;
      layoutNodes.push({
        id: familyNodeId,
        type: "family",
        generation: generation - 1,
        x: familyX + LAYOUT.NODE_WIDTH / 2 - LAYOUT.FAMILY_NODE_SIZE / 2,
        y: genY(generation - 1) + LAYOUT.NODE_HEIGHT + 15,
        width: LAYOUT.FAMILY_NODE_SIZE,
        data: {
          familyId: originFamily.id,
          marriageDate: originFamily.marriageDate,
          unionType: originFamily.unionType,
        },
      });
      placedFamilies.add(originFamily.id);

      // Edges : parents → famille
      if (hasFather && originFamily.husbandId) {
        edges.push({
          id: `edge-husband-${originFamily.id}`,
          source: `person-${originFamily.husbandId}`,
          target: familyNodeId,
          type: "smoothstep",
          style: { stroke: "#f59e0b", strokeWidth: 2 },
        });
      }
      if (hasMother && originFamily.wifeId) {
        edges.push({
          id: `edge-wife-${originFamily.id}`,
          source: `person-${originFamily.wifeId}`,
          target: familyNodeId,
          type: "smoothstep",
          style: { stroke: "#f59e0b", strokeWidth: 2 },
        });
      }

      // Edge : famille → enfant (cette personne)
      edges.push({
        id: `edge-child-${originFamily.id}-${personId}`,
        source: familyNodeId,
        target: `person-${personId}`,
        type: "smoothstep",
        style: { stroke: "#6b7280", strokeWidth: 1.5 },
      });
    }

    // Placer cette personne sous ses parents
    let personX: number;
    if (hasFather && hasMother) {
      personX = (fatherX + motherX) / 2;
    } else if (hasFather) {
      personX = fatherX;
    } else if (hasMother) {
      personX = motherX;
    } else {
      personX = getGenX(generation);
    }

    if (!placedPersons.has(personId)) {
      placedPersons.add(personId);
      const person = persons.get(personId);
      if (person) {
        layoutNodes.push({
          id: `person-${personId}`,
          type: "person",
          generation,
          x: personX,
          y: genY(generation),
          width: LAYOUT.NODE_WIDTH,
          data: {
            person,
            generation,
            isRoot: personId === rootId,
          },
        });
      }
    }

    return personX;
  }

  // ============================================
  // 2. Placer les descendants (vers le bas, récursif)
  // ============================================
  function placeDescendants(personId: string, generation: number, baseX: number) {
    // Trouver les familles où cette personne est parent
    const parentFamilies = families.filter(
      (f) => f.husbandId === personId || f.wifeId === personId
    );

    for (const family of parentFamilies) {
      if (placedFamilies.has(family.id)) continue;

      // Placer le conjoint
      const spouseId =
        family.husbandId === personId ? family.wifeId : family.husbandId;
      let spouseX = baseX + LAYOUT.NODE_WIDTH + LAYOUT.COUPLE_GAP;

      if (spouseId && !placedPersons.has(spouseId)) {
        const spouse = persons.get(spouseId);
        if (spouse) {
          placedPersons.add(spouseId);
          layoutNodes.push({
            id: `person-${spouseId}`,
            type: "person",
            generation,
            x: spouseX,
            y: genY(generation),
            width: LAYOUT.NODE_WIDTH,
            data: {
              person: spouse,
              generation,
              isRoot: false,
            },
          });
        }
      } else if (spouseId && placedPersons.has(spouseId)) {
        const existing = layoutNodes.find((n) => n.id === `person-${spouseId}`);
        if (existing) spouseX = existing.x;
      }

      // Nœud famille
      const familyNodeId = `family-${family.id}`;
      const familyX = (baseX + spouseX) / 2 + LAYOUT.NODE_WIDTH / 2 - LAYOUT.FAMILY_NODE_SIZE / 2;

      layoutNodes.push({
        id: familyNodeId,
        type: "family",
        generation,
        x: familyX,
        y: genY(generation) + LAYOUT.NODE_HEIGHT + 15,
        width: LAYOUT.FAMILY_NODE_SIZE,
        data: {
          familyId: family.id,
          marriageDate: family.marriageDate,
          unionType: family.unionType,
        },
      });
      placedFamilies.add(family.id);

      // Edges vers famille
      edges.push({
        id: `edge-husband-${family.id}`,
        source: `person-${personId}`,
        target: familyNodeId,
        type: "smoothstep",
        style: { stroke: "#f59e0b", strokeWidth: 2 },
      });

      if (spouseId) {
        edges.push({
          id: `edge-wife-${family.id}`,
          source: `person-${spouseId}`,
          target: familyNodeId,
          type: "smoothstep",
          style: { stroke: "#f59e0b", strokeWidth: 2 },
        });
      }

      // Placer les enfants
      const childGeneration = generation + 1;
      const childrenSorted = [...family.children].sort(
        (a, b) => a.birthOrder - b.birthOrder
      );
      const totalChildrenWidth =
        childrenSorted.length * LAYOUT.NODE_WIDTH +
        (childrenSorted.length - 1) * LAYOUT.HORIZONTAL_GAP;
      const startX = familyX + LAYOUT.FAMILY_NODE_SIZE / 2 - totalChildrenWidth / 2;

      childrenSorted.forEach((child, index) => {
        if (placedPersons.has(child.personId)) return;

        const childX = startX + index * (LAYOUT.NODE_WIDTH + LAYOUT.HORIZONTAL_GAP);
        const childPerson = persons.get(child.personId);

        if (childPerson) {
          placedPersons.add(child.personId);
          layoutNodes.push({
            id: `person-${child.personId}`,
            type: "person",
            generation: childGeneration,
            x: childX,
            y: genY(childGeneration),
            width: LAYOUT.NODE_WIDTH,
            data: {
              person: childPerson,
              generation: childGeneration,
              isRoot: false,
            },
          });

          // Edge famille → enfant
          edges.push({
            id: `edge-child-${family.id}-${child.personId}`,
            source: familyNodeId,
            target: `person-${child.personId}`,
            type: "smoothstep",
            style: { stroke: "#6b7280", strokeWidth: 1.5 },
          });

          // Récursivement placer les descendants de cet enfant
          placeDescendants(child.personId, childGeneration, childX);
        }
      });
    }
  }

  // ============================================
  // 3. Exécution
  // ============================================
  const rootPerson = persons.get(rootId);
  if (!rootPerson) {
    return { nodes: [], edges: [] };
  }

  // Placer les ancêtres (remonte l'arbre)
  const rootX = placeAncestors(rootId, 0);

  // Placer les descendants (descend l'arbre)
  placeDescendants(rootId, 0, rootX);

  // ============================================
  // 4. Centrage horizontal
  // ============================================
  if (layoutNodes.length > 0) {
    const minX = Math.min(...layoutNodes.map((n) => n.x));
    const maxX = Math.max(...layoutNodes.map((n) => n.x + n.width));
    const centerOffset = -(minX + maxX) / 2;

    layoutNodes.forEach((n) => {
      n.x += centerOffset;
    });
  }

  // ============================================
  // 5. Convertir en format React Flow
  // ============================================
  const nodes: FlowNode[] = layoutNodes.map((n) => ({
    id: n.id,
    type: n.type,
    position: { x: n.x, y: n.y },
    data: n.data,
  }));

  return { nodes, edges };
}