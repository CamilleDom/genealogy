import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { familyCreateSchema } from "@/lib/validations";
import {
  successResponse,
  validationErrorResponse,
  serverErrorResponse,
  errorResponse,
} from "@/lib/api-helpers";

// Sélection commune pour les personnes dans les familles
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
// GET /api/families — Liste des familles
// ============================================
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const personId = searchParams.get("personId");

    // Si personId est fourni, retourner les familles de cette personne
    const where = personId
      ? {
          OR: [
            { husbandId: personId },
            { wifeId: personId },
            { children: { some: { personId } } },
          ],
        }
      : {};

    const families = await prisma.family.findMany({
      where,
      include: {
        husband: { select: personSelect },
        wife: { select: personSelect },
        children: {
          include: {
            person: { select: personSelect },
          },
          orderBy: { birthOrder: "asc" },
        },
      },
      orderBy: { marriageDate: "asc" },
    });

    return successResponse({
      data: families,
      total: families.length,
    });
  } catch (error) {
    return serverErrorResponse(error);
  }
}

// ============================================
// POST /api/families — Créer une famille
// ============================================
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Valider les données
    const result = familyCreateSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error);
    }

    const data = result.data;

    // Vérifier qu'au moins un parent est défini
    if (!data.husbandId && !data.wifeId) {
      return errorResponse(
        "Au moins un des deux partenaires doit être défini",
        422
      );
    }

    // Vérifier que les deux partenaires ne sont pas la même personne
    if (data.husbandId && data.wifeId && data.husbandId === data.wifeId) {
      return errorResponse(
        "Les deux partenaires ne peuvent pas être la même personne",
        422
      );
    }

    // Vérifier que les personnes existent
    if (data.husbandId) {
      const husband = await prisma.person.findUnique({
        where: { id: data.husbandId },
      });
      if (!husband) {
        return errorResponse(
          `Le partenaire 1 (id: ${data.husbandId}) n'existe pas`,
          404
        );
      }
    }

    if (data.wifeId) {
      const wife = await prisma.person.findUnique({
        where: { id: data.wifeId },
      });
      if (!wife) {
        return errorResponse(
          `Le partenaire 2 (id: ${data.wifeId}) n'existe pas`,
          404
        );
      }
    }

    // Vérifier que les enfants existent
    if (data.children && data.children.length > 0) {
      for (const child of data.children) {
        const person = await prisma.person.findUnique({
          where: { id: child.personId },
        });
        if (!person) {
          return errorResponse(
            `L'enfant (id: ${child.personId}) n'existe pas`,
            404
          );
        }
      }
    }

    // Créer la famille avec les enfants
    const family = await prisma.family.create({
      data: {
        husbandId: data.husbandId ?? null,
        wifeId: data.wifeId ?? null,
        marriageDate: data.marriageDate ?? null,
        marriagePlace: data.marriagePlace ?? null,
        divorceDate: data.divorceDate ?? null,
        unionType: data.unionType,
        children:
          data.children && data.children.length > 0
            ? {
                create: data.children.map((child) => ({
                  personId: child.personId,
                  birthOrder: child.birthOrder,
                  childType: child.childType,
                })),
              }
            : undefined,
      },
      include: {
        husband: { select: personSelect },
        wife: { select: personSelect },
        children: {
          include: {
            person: { select: personSelect },
          },
          orderBy: { birthOrder: "asc" },
        },
      },
    });

    return successResponse(family, 201);
  } catch (error) {
    return serverErrorResponse(error);
  }
}