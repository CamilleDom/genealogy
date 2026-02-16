import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { personUpdateSchema } from "@/lib/validations";
import {
  successResponse,
  notFoundResponse,
  validationErrorResponse,
  serverErrorResponse,
  errorResponse,
} from "@/lib/api-helpers";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// ============================================
// GET /api/people/[id] — Détail d'une personne
// ============================================
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const person = await prisma.person.findUnique({
      where: { id },
      include: {
        // Familles où cette personne est le mari
        familiesAsHusband: {
          include: {
            wife: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                gender: true,
                birthDate: true,
                deathDate: true,
                photoUrl: true,
              },
            },
            children: {
              include: {
                person: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    gender: true,
                    birthDate: true,
                    deathDate: true,
                    photoUrl: true,
                  },
                },
              },
              orderBy: { birthOrder: "asc" },
            },
          },
        },
        // Familles où cette personne est la femme
        familiesAsWife: {
          include: {
            husband: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                gender: true,
                birthDate: true,
                deathDate: true,
                photoUrl: true,
              },
            },
            children: {
              include: {
                person: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    gender: true,
                    birthDate: true,
                    deathDate: true,
                    photoUrl: true,
                  },
                },
              },
              orderBy: { birthOrder: "asc" },
            },
          },
        },
        // Famille d'origine (en tant qu'enfant)
        childInFamilies: {
          include: {
            family: {
              include: {
                husband: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    gender: true,
                    birthDate: true,
                    deathDate: true,
                    photoUrl: true,
                  },
                },
                wife: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    gender: true,
                    birthDate: true,
                    deathDate: true,
                    photoUrl: true,
                  },
                },
                children: {
                  include: {
                    person: {
                      select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        gender: true,
                        birthDate: true,
                        deathDate: true,
                        photoUrl: true,
                      },
                    },
                  },
                  orderBy: { birthOrder: "asc" },
                },
              },
            },
          },
        },
        // Événements
        events: {
          orderBy: { date: "asc" },
        },
      },
    });

    if (!person) {
      return notFoundResponse("Personne");
    }

    return successResponse(person);
  } catch (error) {
    return serverErrorResponse(error);
  }
}

// ============================================
// PUT /api/people/[id] — Modifier une personne
// ============================================
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Vérifier que la personne existe
    const existing = await prisma.person.findUnique({ where: { id } });
    if (!existing) {
      return notFoundResponse("Personne");
    }

    // Valider les données
    const result = personUpdateSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error);
    }

    const data = result.data;

    // Mettre à jour
    const person = await prisma.person.update({
      where: { id },
      data: {
        ...(data.firstName !== undefined && { firstName: data.firstName }),
        ...(data.lastName !== undefined && { lastName: data.lastName }),
        ...(data.birthName !== undefined && {
          birthName: data.birthName ?? null,
        }),
        ...(data.gender !== undefined && { gender: data.gender }),
        ...(data.birthDate !== undefined && {
          birthDate: data.birthDate ?? null,
        }),
        ...(data.birthPlace !== undefined && {
          birthPlace: data.birthPlace ?? null,
        }),
        ...(data.deathDate !== undefined && {
          deathDate: data.deathDate ?? null,
        }),
        ...(data.deathPlace !== undefined && {
          deathPlace: data.deathPlace ?? null,
        }),
        ...(data.profession !== undefined && {
          profession: data.profession ?? null,
        }),
        ...(data.notes !== undefined && { notes: data.notes ?? null }),
        ...(data.photoUrl !== undefined && {
          photoUrl: data.photoUrl ?? null,
        }),
      },
      include: {
        familiesAsHusband: true,
        familiesAsWife: true,
        childInFamilies: true,
        events: true,
      },
    });

    return successResponse(person);
  } catch (error) {
    return serverErrorResponse(error);
  }
}

// ============================================
// DELETE /api/people/[id] — Supprimer une personne
// ============================================
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Vérifier que la personne existe
    const existing = await prisma.person.findUnique({ where: { id } });
    if (!existing) {
      return notFoundResponse("Personne");
    }

    // Vérifier les dépendances
    const familiesAsParent = await prisma.family.count({
      where: {
        OR: [{ husbandId: id }, { wifeId: id }],
      },
    });

    const asChild = await prisma.familyChild.count({
      where: { personId: id },
    });

    // Supprimer (les cascades s'occupent des Event et FamilyChild)
    await prisma.person.delete({ where: { id } });

    return successResponse({
      message: `${existing.firstName} ${existing.lastName} a été supprimé(e)`,
      deletedId: id,
      cascaded: {
        familyLinksRemoved: familiesAsParent + asChild,
      },
    });
  } catch (error) {
    return serverErrorResponse(error);
  }
}