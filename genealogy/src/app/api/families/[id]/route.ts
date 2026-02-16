import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { familyUpdateSchema } from "@/lib/validations";
import {
  successResponse,
  notFoundResponse,
  validationErrorResponse,
  serverErrorResponse,
  errorResponse,
} from "@/lib/api-helpers";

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

const familyInclude = {
  husband: { select: personSelect },
  wife: { select: personSelect },
  children: {
    include: {
      person: { select: personSelect },
    },
    orderBy: { birthOrder: "asc" as const },
  },
};

interface RouteParams {
  params: Promise<{ id: string }>;
}

// ============================================
// GET /api/families/[id] — Détail d'une famille
// ============================================
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const family = await prisma.family.findUnique({
      where: { id },
      include: familyInclude,
    });

    if (!family) {
      return notFoundResponse("Famille");
    }

    return successResponse(family);
  } catch (error) {
    return serverErrorResponse(error);
  }
}

// ============================================
// PUT /api/families/[id] — Modifier une famille
// ============================================
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Vérifier que la famille existe
    const existing = await prisma.family.findUnique({ where: { id } });
    if (!existing) {
      return notFoundResponse("Famille");
    }

    // Valider les données
    const result = familyUpdateSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error);
    }

    const data = result.data;

    // Vérifier la cohérence des partenaires
    const newHusbandId =
      data.husbandId !== undefined ? data.husbandId : existing.husbandId;
    const newWifeId =
      data.wifeId !== undefined ? data.wifeId : existing.wifeId;

    if (!newHusbandId && !newWifeId) {
      return errorResponse(
        "Au moins un des deux partenaires doit être défini",
        422
      );
    }

    if (newHusbandId && newWifeId && newHusbandId === newWifeId) {
      return errorResponse(
        "Les deux partenaires ne peuvent pas être la même personne",
        422
      );
    }

    // Vérifier l'existence des partenaires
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

    // Si les enfants sont fournis, recréer la liste
    if (data.children !== undefined) {
      // Vérifier l'existence des enfants
      for (const child of data.children ?? []) {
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

      // Supprimer les anciens liens
      await prisma.familyChild.deleteMany({ where: { familyId: id } });

      // Recréer les nouveaux liens
      if (data.children && data.children.length > 0) {
        await prisma.familyChild.createMany({
          data: data.children.map((child) => ({
            familyId: id,
            personId: child.personId,
            birthOrder: child.birthOrder ?? 0,
            childType: child.childType ?? "BIOLOGICAL",
          })),
        });
      }
    }

    // Mettre à jour la famille
    const family = await prisma.family.update({
      where: { id },
      data: {
        ...(data.husbandId !== undefined && {
          husbandId: data.husbandId ?? null,
        }),
        ...(data.wifeId !== undefined && { wifeId: data.wifeId ?? null }),
        ...(data.marriageDate !== undefined && {
          marriageDate: data.marriageDate ?? null,
        }),
        ...(data.marriagePlace !== undefined && {
          marriagePlace: data.marriagePlace ?? null,
        }),
        ...(data.divorceDate !== undefined && {
          divorceDate: data.divorceDate ?? null,
        }),
        ...(data.unionType !== undefined && { unionType: data.unionType }),
      },
      include: familyInclude,
    });

    return successResponse(family);
  } catch (error) {
    return serverErrorResponse(error);
  }
}

// ============================================
// DELETE /api/families/[id] — Supprimer une famille
// ============================================
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Vérifier que la famille existe
    const existing = await prisma.family.findUnique({
      where: { id },
      include: {
        husband: { select: { firstName: true, lastName: true } },
        wife: { select: { firstName: true, lastName: true } },
        children: true,
      },
    });

    if (!existing) {
      return notFoundResponse("Famille");
    }

    // Construire un message descriptif
    const husbandName = existing.husband
      ? `${existing.husband.firstName} ${existing.husband.lastName}`
      : "Inconnu";
    const wifeName = existing.wife
      ? `${existing.wife.firstName} ${existing.wife.lastName}`
      : "Inconnu";

    // Supprimer (cascade sur FamilyChild)
    await prisma.family.delete({ where: { id } });

    return successResponse({
      message: `Famille ${husbandName} × ${wifeName} supprimée`,
      deletedId: id,
      childrenUnlinked: existing.children.length,
    });
  } catch (error) {
    return serverErrorResponse(error);
  }
}