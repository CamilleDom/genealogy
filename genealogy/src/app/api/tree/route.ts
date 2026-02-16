import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  successResponse,
  errorResponse,
  serverErrorResponse,
} from "@/lib/api-helpers";
import { calculateTreeLayout, type RawTreeData, type TreePerson, type TreeFamily } from "@/lib/tree-utils";
import type { PersonSummary } from "@/types";

const personSelect = {
  id: true,
  firstName: true,
  lastName: true,
  birthName: true,
  gender: true,
  birthDate: true,
  birthPlace: true,
  deathDate: true,
  deathPlace: true,
  profession: true,
  photoUrl: true,
};

// ============================================
// Collecte récursive des ancêtres
// ============================================
async function collectAncestors(
  personId: string,
  depth: number,
  maxDepth: number,
  persons: Map<string, TreePerson>,
  families: TreeFamily[]
) {
  if (depth >= maxDepth) return;

  // Trouver les familles où cette personne est enfant
  const childLinks = await prisma.familyChild.findMany({
    where: { personId },
    include: {
      family: {
        include: {
          husband: { select: personSelect },
          wife: { select: personSelect },
          children: {
            include: { person: { select: personSelect } },
            orderBy: { birthOrder: "asc" },
          },
        },
      },
    },
  });

  for (const link of childLinks) {
    const family = link.family;

    // Vérifier si cette famille est déjà collectée
    if (families.some((f) => f.id === family.id)) continue;

    // Ajouter la famille
    families.push({
      id: family.id,
      husbandId: family.husbandId,
      wifeId: family.wifeId,
      husband: family.husband as PersonSummary | null,
      wife: family.wife as PersonSummary | null,
      marriageDate: family.marriageDate,
      marriagePlace: family.marriagePlace,
      unionType: family.unionType,
      children: family.children.map((c) => ({
        id: c.id,
        personId: c.personId,
        birthOrder: c.birthOrder,
        person: c.person as PersonSummary,
      })),
    });

    // Ajouter les parents comme personnes
    if (family.husband && !persons.has(family.husband.id)) {
      persons.set(family.husband.id, {
        ...(family.husband as PersonSummary),
        generation: -(depth + 1),
      });
      // Remonter récursivement
      await collectAncestors(family.husband.id, depth + 1, maxDepth, persons, families);
    }

    if (family.wife && !persons.has(family.wife.id)) {
      persons.set(family.wife.id, {
        ...(family.wife as PersonSummary),
        generation: -(depth + 1),
      });
      await collectAncestors(family.wife.id, depth + 1, maxDepth, persons, families);
    }

    // Ajouter les frères/sœurs
    for (const child of family.children) {
      if (!persons.has(child.personId)) {
        persons.set(child.personId, {
          ...(child.person as PersonSummary),
          generation: -depth,
        });
      }
    }
  }
}

// ============================================
// Collecte récursive des descendants
// ============================================
async function collectDescendants(
  personId: string,
  depth: number,
  maxDepth: number,
  persons: Map<string, TreePerson>,
  families: TreeFamily[]
) {
  if (depth >= maxDepth) return;

  // Trouver les familles où cette personne est parent
  const parentFamilies = await prisma.family.findMany({
    where: {
      OR: [{ husbandId: personId }, { wifeId: personId }],
    },
    include: {
      husband: { select: personSelect },
      wife: { select: personSelect },
      children: {
        include: { person: { select: personSelect } },
        orderBy: { birthOrder: "asc" },
      },
    },
  });

  for (const family of parentFamilies) {
    if (families.some((f) => f.id === family.id)) continue;

    families.push({
      id: family.id,
      husbandId: family.husbandId,
      wifeId: family.wifeId,
      husband: family.husband as PersonSummary | null,
      wife: family.wife as PersonSummary | null,
      marriageDate: family.marriageDate,
      marriagePlace: family.marriagePlace,
      unionType: family.unionType,
      children: family.children.map((c) => ({
        id: c.id,
        personId: c.personId,
        birthOrder: c.birthOrder,
        person: c.person as PersonSummary,
      })),
    });

    // Ajouter le conjoint
    const spouseId = family.husbandId === personId ? family.wifeId : family.husbandId;
    const spouse = family.husbandId === personId ? family.wife : family.husband;

    if (spouseId && spouse && !persons.has(spouseId)) {
      persons.set(spouseId, {
        ...(spouse as PersonSummary),
        generation: depth,
      });
    }

    // Ajouter les enfants et descendre récursivement
    for (const child of family.children) {
      if (!persons.has(child.personId)) {
        persons.set(child.personId, {
          ...(child.person as PersonSummary),
          generation: depth + 1,
        });
      }
      await collectDescendants(child.personId, depth + 1, maxDepth, persons, families);
    }
  }
}

// ============================================
// GET /api/tree
// ============================================
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    let rootId = searchParams.get("rootId");
    const ancestorDepth = parseInt(searchParams.get("ancestors") ?? "4");
    const descendantDepth = parseInt(searchParams.get("descendants") ?? "4");

    // Si pas de rootId, prendre la première personne
    if (!rootId) {
      const firstPerson = await prisma.person.findFirst({
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });
      if (!firstPerson) {
        return errorResponse("Aucune personne dans la base de données", 404);
      }
      rootId = firstPerson.id;
    }

    // Vérifier que la personne racine existe
    const rootPerson = await prisma.person.findUnique({
      where: { id: rootId },
      select: personSelect,
    });

    if (!rootPerson) {
      return errorResponse("Personne racine non trouvée", 404);
    }

    // Collecter les données
    const persons = new Map<string, TreePerson>();
    const families: TreeFamily[] = [];

    // Ajouter la personne racine
    persons.set(rootId, {
      ...(rootPerson as PersonSummary),
      generation: 0,
    });

    // Collecter ancêtres et descendants
    await collectAncestors(rootId, 0, ancestorDepth, persons, families);
    await collectDescendants(rootId, 0, descendantDepth, persons, families);

    // Calculer le layout
    const rawData: RawTreeData = { persons, families, rootId };
    const { nodes, edges } = calculateTreeLayout(rawData);

    return successResponse({
      nodes,
      edges,
      rootId,
      stats: {
        persons: persons.size,
        families: families.length,
      },
    });
  } catch (error) {
    return serverErrorResponse(error);
  }
}