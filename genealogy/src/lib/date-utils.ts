/**
 * Parse une date partielle en objet structuré
 * Accepte : "2024", "2024-03", "2024-03-15"
 */
export interface PartialDate {
  year: number | null;
  month: number | null;
  day: number | null;
  precision: "EXACT" | "MONTH" | "YEAR" | "UNKNOWN";
}

export function parsePartialDate(dateStr: string | null | undefined): PartialDate {
  if (!dateStr) {
    return { year: null, month: null, day: null, precision: "UNKNOWN" };
  }

  const parts = dateStr.split("-").map(Number);

  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    return { year: parts[0], month: parts[1], day: parts[2], precision: "EXACT" };
  }
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    return { year: parts[0], month: parts[1], day: null, precision: "MONTH" };
  }
  if (parts.length === 1 && !isNaN(parts[0])) {
    return { year: parts[0], month: null, day: null, precision: "YEAR" };
  }

  return { year: null, month: null, day: null, precision: "UNKNOWN" };
}

/**
 * Convertit une date partielle en Date JS (pour tri/comparaison)
 * Utilise le 1er du mois / 1er janvier si incomplet
 */
export function partialDateToDate(dateStr: string | null | undefined): Date | null {
  const parsed = parsePartialDate(dateStr);
  if (parsed.precision === "UNKNOWN" || parsed.year === null) return null;

  return new Date(parsed.year, (parsed.month ?? 1) - 1, parsed.day ?? 1);
}

/**
 * Compare deux dates partielles (-1, 0, 1)
 */
export function comparePartialDates(
  a: string | null | undefined,
  b: string | null | undefined
): number {
  const dateA = partialDateToDate(a);
  const dateB = partialDateToDate(b);

  if (!dateA && !dateB) return 0;
  if (!dateA) return 1;
  if (!dateB) return -1;

  return dateA.getTime() - dateB.getTime();
}