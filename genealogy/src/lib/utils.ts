import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formate une date partielle (YYYY, YYYY-MM, YYYY-MM-DD) en texte lisible
 */
export function formatPartialDate(date: string | null | undefined): string {
  if (!date) return "Inconnue";

  const parts = date.split("-");
  const months = [
    "",
    "janvier",
    "février",
    "mars",
    "avril",
    "mai",
    "juin",
    "juillet",
    "août",
    "septembre",
    "octobre",
    "novembre",
    "décembre",
  ];

  if (parts.length === 1) {
    return parts[0]; // Juste l'année
  }
  if (parts.length === 2) {
    return `${months[parseInt(parts[1])]} ${parts[0]}`;
  }
  if (parts.length === 3) {
    return `${parseInt(parts[2])} ${months[parseInt(parts[1])]} ${parts[0]}`;
  }

  return date;
}

/**
 * Calcule l'âge à partir d'une date de naissance et (optionnellement) de décès
 */
export function calculateAge(
  birthDate: string | null | undefined,
  deathDate?: string | null
): string {
  if (!birthDate) return "";

  const birth = new Date(birthDate);
  const end = deathDate ? new Date(deathDate) : new Date();

  if (isNaN(birth.getTime())) return "";

  let age = end.getFullYear() - birth.getFullYear();
  const monthDiff = end.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && end.getDate() < birth.getDate())) {
    age--;
  }

  return `${age} ans`;
}

/**
 * Résumé de dates pour affichage compact : "1845 - 1920"
 */
export function dateSummary(
  birthDate: string | null | undefined,
  deathDate: string | null | undefined
): string {
  const birth = birthDate ? birthDate.substring(0, 4) : "?";
  const death = deathDate ? deathDate.substring(0, 4) : "";

  if (death) return `${birth} – ${death}`;
  if (birthDate) return `né(e) en ${birth}`;
  return "";
}

/**
 * Couleur CSS selon le genre
 */
export function genderColor(gender: string): string {
  switch (gender) {
    case "MALE":
      return "#3b82f6";
    case "FEMALE":
      return "#ec4899";
    default:
      return "#9ca3af";
  }
}

/**
 * Icône selon le genre
 */
export function genderIcon(gender: string): string {
  switch (gender) {
    case "MALE":
      return "♂";
    case "FEMALE":
      return "♀";
    default:
      return "?";
  }
}