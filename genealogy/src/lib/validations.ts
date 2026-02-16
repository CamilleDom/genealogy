import { z } from "zod";

// ============================================
// PERSONNES
// ============================================

export const personCreateSchema = z.object({
  firstName: z
    .string()
    .min(1, "Le prénom est requis")
    .max(100, "Le prénom est trop long"),
  lastName: z
    .string()
    .min(1, "Le nom est requis")
    .max(100, "Le nom est trop long"),
  birthName: z.string().max(100).nullable().optional(),
  gender: z.enum(["MALE", "FEMALE", "UNKNOWN"]).default("UNKNOWN"),
  birthDate: z
    .string()
    .regex(
      /^\d{4}(-\d{2})?(-\d{2})?$/,
      "Format de date invalide (YYYY, YYYY-MM ou YYYY-MM-DD)"
    )
    .nullable()
    .optional(),
  birthPlace: z.string().max(200).nullable().optional(),
  deathDate: z
    .string()
    .regex(
      /^\d{4}(-\d{2})?(-\d{2})?$/,
      "Format de date invalide (YYYY, YYYY-MM ou YYYY-MM-DD)"
    )
    .nullable()
    .optional(),
  deathPlace: z.string().max(200).nullable().optional(),
  profession: z.string().max(200).nullable().optional(),
  notes: z.string().nullable().optional(),
  photoUrl: z.string().max(500).nullable().optional(),
});

export const personUpdateSchema = personCreateSchema.partial();

export type PersonCreateInput = z.infer<typeof personCreateSchema>;
export type PersonUpdateInput = z.infer<typeof personUpdateSchema>;

// ============================================
// FAMILLES
// ============================================

export const familyCreateSchema = z.object({
  husbandId: z.string().cuid().nullable().optional(),
  wifeId: z.string().cuid().nullable().optional(),
  marriageDate: z
    .string()
    .regex(
      /^\d{4}(-\d{2})?(-\d{2})?$/,
      "Format de date invalide (YYYY, YYYY-MM ou YYYY-MM-DD)"
    )
    .nullable()
    .optional(),
  marriagePlace: z.string().max(200).nullable().optional(),
  divorceDate: z
    .string()
    .regex(
      /^\d{4}(-\d{2})?(-\d{2})?$/,
      "Format de date invalide (YYYY, YYYY-MM ou YYYY-MM-DD)"
    )
    .nullable()
    .optional(),
  unionType: z.enum(["MARRIAGE", "PARTNERSHIP", "UNKNOWN"]).default("MARRIAGE"),
  children: z
    .array(
      z.object({
        personId: z.string().cuid(),
        birthOrder: z.number().int().min(0).default(0),
        childType: z
          .enum(["BIOLOGICAL", "ADOPTED", "FOSTER", "UNKNOWN"])
          .default("BIOLOGICAL"),
      })
    )
    .optional(),
});

export const familyUpdateSchema = familyCreateSchema.partial();

export type FamilyCreateInput = z.infer<typeof familyCreateSchema>;
export type FamilyUpdateInput = z.infer<typeof familyUpdateSchema>;

// ============================================
// PARAMÈTRES DE REQUÊTE
// ============================================

export const peopleQuerySchema = z.object({
  search: z.string().optional(),
  gender: z.enum(["MALE", "FEMALE", "UNKNOWN"]).optional(),
  status: z.enum(["living", "deceased", "all"]).default("all"),
  sort: z
    .enum(["firstName", "lastName", "birthDate", "createdAt"])
    .default("lastName"),
  order: z.enum(["asc", "desc"]).default("asc"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type PeopleQueryParams = z.infer<typeof peopleQuerySchema>;