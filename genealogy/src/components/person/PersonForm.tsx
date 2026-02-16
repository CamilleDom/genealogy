"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  User,
  MapPin,
  Briefcase,
  StickyNote,
  Camera,
  Upload,
  X,
  Loader2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PartialDateInput } from "./PartialDateInput";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { PersonSummary } from "@/types";

// ============================================
// Schéma Zod pour le formulaire
// ============================================
const personFormSchema = z
  .object({
    firstName: z
      .string()
      .min(1, "Le prénom est requis")
      .max(100, "100 caractères maximum"),
    lastName: z
      .string()
      .min(1, "Le nom est requis")
      .max(100, "100 caractères maximum"),
    birthName: z.string().max(100).optional().or(z.literal("")),
    gender: z.enum(["MALE", "FEMALE", "UNKNOWN"]),
    birthDate: z.string().nullable().optional(),
    birthPlace: z.string().max(200).optional().or(z.literal("")),
    deathDate: z.string().nullable().optional(),
    deathPlace: z.string().max(200).optional().or(z.literal("")),
    profession: z.string().max(200).optional().or(z.literal("")),
    notes: z.string().optional().or(z.literal("")),
    photoUrl: z.string().nullable().optional(),
  })
  .refine(
    (data) => {
      if (data.birthDate && data.deathDate) {
        return data.birthDate <= data.deathDate;
      }
      return true;
    },
    {
      message: "La date de décès doit être postérieure à la date de naissance",
      path: ["deathDate"],
    }
  );

type PersonFormValues = z.infer<typeof personFormSchema>;

// ============================================
// Props
// ============================================
interface PersonFormProps {
  /** Données existantes (mode édition) */
  initialData?: PersonSummary | null;
  /** Mode du formulaire */
  mode: "create" | "edit";
  /** Callback après soumission réussie */
  onSuccess: (person: PersonSummary) => void;
  /** Callback annulation */
  onCancel: () => void;
  /** Afficher le formulaire en cours de soumission */
  isSubmitting?: boolean;
}

// ============================================
// Composant
// ============================================
export function PersonForm({
  initialData,
  mode,
  onSuccess,
  onCancel,
}: PersonFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    initialData?.photoUrl ?? null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<PersonFormValues>({
    resolver: zodResolver(personFormSchema),
    defaultValues: {
      firstName: initialData?.firstName ?? "",
      lastName: initialData?.lastName ?? "",
      birthName: initialData?.birthName ?? "",
      gender: (initialData?.gender as "MALE" | "FEMALE" | "UNKNOWN") ?? "UNKNOWN",
      birthDate: initialData?.birthDate ?? null,
      birthPlace: initialData?.birthPlace ?? "",
      deathDate: initialData?.deathDate ?? null,
      deathPlace: initialData?.deathPlace ?? "",
      profession: initialData?.profession ?? "",
      notes: "",
      photoUrl: initialData?.photoUrl ?? null,
    },
  });

  const watchGender = watch("gender");
  const watchBirthDate = watch("birthDate");
  const watchDeathDate = watch("deathDate");

  // ============================================
  // Upload de photo
  // ============================================
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Prévisualisation immédiate
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Erreur lors de l'upload");
      }

      const result = await response.json();
      setValue("photoUrl", result.url, { shouldDirty: true });
      toast.success("Photo uploadée");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erreur lors de l'upload"
      );
      setPhotoPreview(initialData?.photoUrl ?? null);
      setValue("photoUrl", initialData?.photoUrl ?? null);
    } finally {
      setIsUploading(false);
    }
  };

  const removePhoto = () => {
    setPhotoPreview(null);
    setValue("photoUrl", null, { shouldDirty: true });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ============================================
  // Soumission
  // ============================================
  const onSubmit = async (data: PersonFormValues) => {
    setIsSubmitting(true);

    try {
      const body = {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim().toUpperCase(),
        birthName: data.birthName?.trim() || null,
        gender: data.gender,
        birthDate: data.birthDate || null,
        birthPlace: data.birthPlace?.trim() || null,
        deathDate: data.deathDate || null,
        deathPlace: data.deathPlace?.trim() || null,
        profession: data.profession?.trim() || null,
        notes: data.notes?.trim() || null,
        photoUrl: data.photoUrl || null,
      };

      const url =
        mode === "create"
          ? "/api/people"
          : `/api/people/${initialData?.id}`;

      const response = await fetch(url, {
        method: mode === "create" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.details
            ? error.details.map((d: { message: string }) => d.message).join(", ")
            : error.error || "Erreur"
        );
      }

      const result = await response.json();

      toast.success(
        mode === "create"
          ? `${result.firstName} ${result.lastName} a été ajouté(e)`
          : `${result.firstName} ${result.lastName} a été mis(e) à jour`
      );

      onSuccess(result);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // Initiales pour l'avatar
  // ============================================
  const getInitials = () => {
    const first = watch("firstName")?.[0] ?? "";
    const last = watch("lastName")?.[0] ?? "";
    return (first + last).toUpperCase() || "?";
  };

  const genderBgColor = () => {
    switch (watchGender) {
      case "MALE": return "bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300";
      case "FEMALE": return "bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300";
      default: return "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300";
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* ============================================ */}
      {/* PHOTO */}
      {/* ============================================ */}
      <div className="flex items-start gap-5">
        <div className="relative group">
          <Avatar className={cn("h-20 w-20 text-xl", genderBgColor())}>
            <AvatarImage src={photoPreview ?? undefined} />
            <AvatarFallback className={genderBgColor()}>
              {isUploading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                getInitials()
              )}
            </AvatarFallback>
          </Avatar>

          {/* Overlay au hover */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            <Camera className="h-5 w-5 text-white" />
          </button>

          {/* Badge supprimer */}
          {photoPreview && (
            <button
              type="button"
              onClick={removePhoto}
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center text-xs hover:bg-destructive/80"
            >
              <X className="h-3 w-3" />
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handlePhotoUpload}
          />
        </div>

        <div className="flex-1 space-y-1">
          <p className="text-sm font-medium">Photo</p>
          <p className="text-xs text-muted-foreground">
            JPG, PNG ou WebP. 5 Mo maximum.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-1.5"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            {isUploading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                Upload...
              </>
            ) : (
              <>
                <Upload className="h-3.5 w-3.5 mr-1.5" />
                {photoPreview ? "Changer la photo" : "Ajouter une photo"}
              </>
            )}
          </Button>
        </div>
      </div>

      <Separator />

      {/* ============================================ */}
      {/* IDENTITÉ */}
      {/* ============================================ */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <User className="h-4 w-4" />
          Identité
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Prénom */}
          <div className="space-y-2">
            <Label htmlFor="firstName">
              Prénom <span className="text-destructive">*</span>
            </Label>
            <Input
              id="firstName"
              {...register("firstName")}
              placeholder="Jean"
              className={cn(errors.firstName && "border-destructive")}
            />
            {errors.firstName && (
              <p className="text-xs text-destructive">
                {errors.firstName.message}
              </p>
            )}
          </div>

          {/* Nom */}
          <div className="space-y-2">
            <Label htmlFor="lastName">
              Nom <span className="text-destructive">*</span>
            </Label>
            <Input
              id="lastName"
              {...register("lastName")}
              placeholder="DUPONT"
              className={cn("uppercase", errors.lastName && "border-destructive")}
            />
            {errors.lastName && (
              <p className="text-xs text-destructive">
                {errors.lastName.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Nom de naissance */}
          <div className="space-y-2">
            <Label htmlFor="birthName">Nom de naissance</Label>
            <Input
              id="birthName"
              {...register("birthName")}
              placeholder="Si différent (ex: nom de jeune fille)"
              className="uppercase"
            />
          </div>

          {/* Genre */}
          <div className="space-y-2">
            <Label>Genre</Label>
            <Select
              value={watchGender}
              onValueChange={(v) =>
                setValue("gender", v as "MALE" | "FEMALE" | "UNKNOWN", {
                  shouldDirty: true,
                })
              }
            >
              <SelectTrigger
                className={cn(
                  watchGender === "MALE" && "border-blue-300 dark:border-blue-700",
                  watchGender === "FEMALE" && "border-pink-300 dark:border-pink-700"
                )}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MALE">
                  <span className="flex items-center gap-2">
                    <span className="text-blue-500">♂</span> Homme
                  </span>
                </SelectItem>
                <SelectItem value="FEMALE">
                  <span className="flex items-center gap-2">
                    <span className="text-pink-500">♀</span> Femme
                  </span>
                </SelectItem>
                <SelectItem value="UNKNOWN">
                  <span className="flex items-center gap-2">
                    <span className="text-gray-400">?</span> Inconnu
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Separator />

      {/* ============================================ */}
      {/* NAISSANCE */}
      {/* ============================================ */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <span className="text-lg">👶</span>
          Naissance
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <PartialDateInput
            label="Date de naissance"
            id="birthDate"
            value={watchBirthDate}
            onChange={(val) =>
              setValue("birthDate", val, { shouldDirty: true, shouldValidate: true })
            }
          />

          <div className="space-y-2">
            <Label htmlFor="birthPlace">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                Lieu de naissance
              </span>
            </Label>
            <Input
              id="birthPlace"
              {...register("birthPlace")}
              placeholder="Lyon, Rhône"
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* ============================================ */}
      {/* DÉCÈS */}
      {/* ============================================ */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <span className="text-lg">✝️</span>
          Décès
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <PartialDateInput
              label="Date de décès"
              id="deathDate"
              value={watchDeathDate}
              onChange={(val) =>
                setValue("deathDate", val, { shouldDirty: true, shouldValidate: true })
              }
            />
            {errors.deathDate && (
              <p className="text-xs text-destructive mt-1">
                {errors.deathDate.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="deathPlace">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                Lieu de décès
              </span>
            </Label>
            <Input
              id="deathPlace"
              {...register("deathPlace")}
              placeholder="Paris"
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* ============================================ */}
      {/* INFORMATIONS COMPLÉMENTAIRES */}
      {/* ============================================ */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <Briefcase className="h-4 w-4" />
          Informations complémentaires
        </div>

        <div className="space-y-2">
          <Label htmlFor="profession">Profession</Label>
          <Input
            id="profession"
            {...register("profession")}
            placeholder="Menuisier, Institutrice, Ingénieur..."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">
            <span className="flex items-center gap-1.5">
              <StickyNote className="h-3.5 w-3.5" />
              Notes
            </span>
          </Label>
          <Textarea
            id="notes"
            {...register("notes")}
            placeholder="Anecdotes, informations complémentaires, sources..."
            rows={4}
            className="resize-y"
          />
        </div>
      </div>

      <Separator />

      {/* ============================================ */}
      {/* BOUTONS */}
      {/* ============================================ */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting || (!isDirty && mode === "edit")}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              {mode === "create" ? "Création..." : "Mise à jour..."}
            </>
          ) : mode === "create" ? (
            "Créer la personne"
          ) : (
            "Enregistrer les modifications"
          )}
        </Button>
      </div>
    </form>
  );
}