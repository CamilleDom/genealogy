import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  personCreateSchema,
  peopleQuerySchema,
} from "@/lib/validations";
import {
  successResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-helpers";
import { Prisma } from "@prisma/client";

// ============================================
// GET /api/people — Liste des personnes
// ============================================
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parser et valider les paramètres de requête
    const queryResult = peopleQuerySchema.safeParse(
      Object.fromEntries(searchParams.entries())
    );

    if (!queryResult.success) {
      return validationErrorResponse(queryResult.error);
    }

    const { search, gender, status, sort, order, page, limit } =
      queryResult.data;

    // Construire les conditions WHERE
    const where: Prisma.PersonWhereInput = {};

    // Recherche textuelle
    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { birthName: { contains: search } },
        { birthPlace: { contains: search } },
        { profession: { contains: search } },
      ];
    }

    // Filtre par genre
    if (gender) {
      where.gender = gender;
    }

    // Filtre vivant/décédé
    if (status === "living") {
      where.deathDate = null;
    } else if (status === "deceased") {
      where.deathDate = { not: null };
    }

    // Compter le total pour la pagination
    const total = await prisma.person.count({ where });

    // Récupérer les personnes avec pagination
    const people = await prisma.person.findMany({
      where,
      orderBy: { [sort]: order },
      skip: (page - 1) * limit,
      take: limit,
      select: {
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
        createdAt: true,
      },
    });

    return successResponse({
      data: people,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return serverErrorResponse(error);
  }
}

// ============================================
// POST /api/people — Créer une personne
// ============================================
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Valider les données
    const result = personCreateSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error);
    }

    const data = result.data;

    // Créer la personne
    const person = await prisma.person.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        birthName: data.birthName ?? null,
        gender: data.gender,
        birthDate: data.birthDate ?? null,
        birthPlace: data.birthPlace ?? null,
        deathDate: data.deathDate ?? null,
        deathPlace: data.deathPlace ?? null,
        profession: data.profession ?? null,
        notes: data.notes ?? null,
        photoUrl: data.photoUrl ?? null,
      },
      include: {
        familiesAsHusband: true,
        familiesAsWife: true,
        childInFamilies: true,
        events: true,
      },
    });

    return successResponse(person, 201);
  } catch (error) {
    return serverErrorResponse(error);
  }
}