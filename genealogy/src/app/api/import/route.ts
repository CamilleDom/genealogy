import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, serverErrorResponse } from "@/lib/api-helpers";
import type { ImportPerson } from "@/lib/csv-parser";

interface ImportResult {
  personsCreated: number;
  personsSkipped: number;
  familiesCreated: number;
  parentPersonsCreated: number;
  errors: string[];
  details: {
    name: string;
    status: "created" | "skipped" | "error";
    message?: string;
  }[];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const persons: ImportPerson[] = body.persons;

    if (!persons || !Array.isArray(persons) || persons.length === 0) {
      return successResponse({
        personsCreated: 0,
        personsSkipped: 0,
        familiesCreated: 0,
        parentPersonsCreated: 0,
        errors: ["Aucune donnée à importer"],
        details: [],
      } as ImportResult);
    }

    const result: ImportResult = {
      personsCreated: 0,
      personsSkipped: 0,
      familiesCreated: 0,
      parentPersonsCreated: 0,
      errors: [],
      details: [],
    };

    // ============================================
    // Phase 1 : Créer toutes les personnes principales du CSV
    // On stocke leur ID avec une clé unique basée sur TOUTES leurs infos
    // pour éviter les confusions avec des homonymes
    // ============================================
    const mainPersonIds = new Map<number, string>(); // index CSV -> id en base

    for (let i = 0; i < persons.length; i++) {
      const p = persons[i];

      try {
        // Vérifier doublon EXACT (même prénom + nom + date de naissance)
        const whereClause: Record<string, unknown> = {
          firstName: { equals: p.firstName },
          lastName: { equals: p.lastName },
        };

        // Ajouter la date de naissance au critère si disponible
        if (p.birthDate) {
          whereClause.birthDate = { equals: p.birthDate };
        }

        const existing = await prisma.person.findFirst({
          where: whereClause,
          select: { id: true },
        });

        if (existing) {
          mainPersonIds.set(i, existing.id);
          result.personsSkipped++;
          result.details.push({
            name: `${p.firstName} ${p.lastName}`,
            status: "skipped",
            message: `Doublon détecté${p.birthDate ? ` (né(e) le ${p.birthDate})` : ""}`,
          });
          continue;
        }

        const created = await prisma.person.create({
          data: {
            firstName: p.firstName,
            lastName: p.lastName,
            birthName: p.birthName,
            gender: p.gender,
            birthDate: p.birthDate,
            birthPlace: p.birthPlace,
            deathDate: p.deathDate,
            deathPlace: p.deathPlace,
            profession: p.profession,
            notes: p.notes,
          },
          select: { id: true },
        });

        mainPersonIds.set(i, created.id);
        result.personsCreated++;
        result.details.push({
          name: `${p.firstName} ${p.lastName}`,
          status: "created",
        });
      } catch (err) {
        result.errors.push(
          `Ligne ${i + 1} (${p.firstName} ${p.lastName}): ${
            err instanceof Error ? err.message : "Erreur"
          }`
        );
        result.details.push({
          name: `${p.firstName} ${p.lastName}`,
          status: "error",
          message: err instanceof Error ? err.message : "Erreur",
        });
      }
    }

    // ============================================
    // Phase 2 : Créer les relations familiales
    // Les parents et conjoints sont cherchés/créés SÉPARÉMENT
    // des personnes principales
    // ============================================

    // Cache pour les parents/conjoints déjà créés dans cette session
    // Clé = "rôle|prénom|nom" pour éviter les confusions
    const relationPersonCache = new Map<string, string>();

    async function findOrCreateRelationPerson(
      firstName: string,
      lastName: string,
      gender: string,
      role: string
    ): Promise<string> {
      const cacheKey = `${role}|${firstName}|${lastName}`;

      // Vérifier le cache de cette session d'import
      const cached = relationPersonCache.get(cacheKey);
      if (cached) return cached;

      // Vérifier si cette personne est déjà dans les personnes principales du CSV
      // en cherchant une correspondance exacte prénom + nom
      for (let i = 0; i < persons.length; i++) {
        const csvPerson = persons[i];
        if (
          csvPerson.firstName.toLowerCase() === firstName.toLowerCase() &&
          csvPerson.lastName.toLowerCase() === lastName.toLowerCase()
        ) {
          const mainId = mainPersonIds.get(i);
          if (mainId) {
            relationPersonCache.set(cacheKey, mainId);
            return mainId;
          }
        }
      }

      // Chercher en base une personne avec ce nom ET ce genre
      // (pour distinguer un père Jean DUPONT d'une mère Jean DUPONT)
      const existing = await prisma.person.findFirst({
        where: {
          firstName: { equals: firstName },
          lastName: { equals: lastName },
          gender: { equals: gender },
        },
        select: { id: true },
      });

      if (existing) {
        relationPersonCache.set(cacheKey, existing.id);
        return existing.id;
      }

      // Chercher sans le genre (cas où le genre n'était pas renseigné)
      const existingAnyGender = await prisma.person.findFirst({
        where: {
          firstName: { equals: firstName },
          lastName: { equals: lastName },
        },
        select: { id: true, gender: true },
      });

      if (existingAnyGender) {
        // Mettre à jour le genre si c'était UNKNOWN
        if (existingAnyGender.gender === "UNKNOWN" && gender !== "UNKNOWN") {
          await prisma.person.update({
            where: { id: existingAnyGender.id },
            data: { gender },
          });
        }
        relationPersonCache.set(cacheKey, existingAnyGender.id);
        return existingAnyGender.id;
      }

      // Créer une nouvelle personne (parent/conjoint)
      const created = await prisma.person.create({
        data: {
          firstName,
          lastName,
          gender,
        },
        select: { id: true },
      });

      result.parentPersonsCreated++;
      relationPersonCache.set(cacheKey, created.id);
      return created.id;
    }

    // Traiter chaque personne du CSV pour créer les liens
    for (let i = 0; i < persons.length; i++) {
      const p = persons[i];
      const personId = mainPersonIds.get(i);
      if (!personId) continue;

      try {
        // ============================================
        // Créer la famille d'origine (père + mère → enfant)
        // ============================================
        const hasFather = p.fatherFirstName && p.fatherLastName;
        const hasMother = p.motherFirstName && p.motherLastName;

        if (hasFather || hasMother) {
          let fatherId: string | null = null;
          let motherId: string | null = null;

          if (hasFather) {
            fatherId = await findOrCreateRelationPerson(
              p.fatherFirstName!,
              p.fatherLastName!,
              "MALE",
              "father"
            );
          }

          if (hasMother) {
            motherId = await findOrCreateRelationPerson(
              p.motherFirstName!,
              p.motherLastName!,
              "FEMALE",
              "mother"
            );
          }

          if (fatherId || motherId) {
            // Chercher une famille existante avec ces MÊMES parents
            const existingFamily = await prisma.family.findFirst({
              where: {
                AND: [
                  { husbandId: fatherId ?? null },
                  { wifeId: motherId ?? null },
                ],
              },
              select: { id: true },
            });

            let familyId: string;

            if (existingFamily) {
              familyId = existingFamily.id;
            } else {
              const family = await prisma.family.create({
                data: {
                  husbandId: fatherId,
                  wifeId: motherId,
                  unionType: "MARRIAGE",
                },
                select: { id: true },
              });
              familyId = family.id;
              result.familiesCreated++;
            }

            // Vérifier si l'enfant est déjà lié à cette famille
            const existingChild = await prisma.familyChild.findFirst({
              where: {
                familyId,
                personId,
              },
            });

            if (!existingChild) {
              // Compter les enfants existants pour le birthOrder
              const childCount = await prisma.familyChild.count({
                where: { familyId },
              });

              await prisma.familyChild.create({
                data: {
                  familyId,
                  personId,
                  birthOrder: childCount + 1,
                  childType: "BIOLOGICAL",
                },
              });
            }
          }
        }

        // ============================================
        // Créer l'union avec le conjoint
        // ============================================
        if (p.spouseFirstName && p.spouseLastName) {
          const spouseGender = p.gender === "MALE" ? "FEMALE" : p.gender === "FEMALE" ? "MALE" : "UNKNOWN";

          const spouseId = await findOrCreateRelationPerson(
            p.spouseFirstName,
            p.spouseLastName,
            spouseGender,
            "spouse"
          );

          // Déterminer qui est husband/wife
          let husbandId: string;
          let wifeId: string;

          if (p.gender === "MALE") {
            husbandId = personId;
            wifeId = spouseId;
          } else if (p.gender === "FEMALE") {
            husbandId = spouseId;
            wifeId = personId;
          } else {
            // Si genre inconnu, on met la personne en husband par défaut
            husbandId = personId;
            wifeId = spouseId;
          }

          // Vérifier les deux sens (éviter les doublons inversés)
          const existingUnion = await prisma.family.findFirst({
            where: {
              OR: [
                { husbandId, wifeId },
                { husbandId: wifeId, wifeId: husbandId },
              ],
            },
          });

          if (!existingUnion) {
            await prisma.family.create({
              data: {
                husbandId,
                wifeId,
                marriageDate: p.marriageDate,
                marriagePlace: p.marriagePlace,
                unionType: "MARRIAGE",
              },
            });
            result.familiesCreated++;
          }
        }
      } catch (err) {
        result.errors.push(
          `Relations pour ${p.firstName} ${p.lastName}: ${
            err instanceof Error ? err.message : "Erreur"
          }`
        );
      }
    }

    // Message de résumé dans les détails
    if (result.parentPersonsCreated > 0) {
      result.details.push({
        name: `${result.parentPersonsCreated} parent(s)/conjoint(s)`,
        status: "created",
        message: "Créés automatiquement à partir des relations",
      });
    }

    return successResponse(result);
  } catch (error) {
    return serverErrorResponse(error);
  }
}