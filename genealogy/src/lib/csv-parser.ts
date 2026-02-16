// ============================================
// TYPES
// ============================================
export interface CsvParseResult {
  headers: string[];
  rows: Record<string, string>[];
  totalRows: number;
  errors: string[];
}

export interface ColumnMapping {
  csvColumn: string;
  targetField: PersonField | null;
}

export type PersonField =
  | "firstName"
  | "lastName"
  | "birthName"
  | "gender"
  | "birthDate"
  | "birthPlace"
  | "deathDate"
  | "deathPlace"
  | "profession"
  | "notes"
  | "fatherFirstName"
  | "fatherLastName"
  | "motherFirstName"
  | "motherLastName"
  | "spouseFirstName"
  | "spouseLastName"
  | "marriageDate"
  | "marriagePlace"
  | "ignore";

export const PERSON_FIELDS: {
  value: PersonField;
  label: string;
  group: string;
}[] = [
  // Identité
  { value: "firstName", label: "Prénom", group: "Identité" },
  { value: "lastName", label: "Nom", group: "Identité" },
  { value: "birthName", label: "Nom de naissance", group: "Identité" },
  { value: "gender", label: "Genre (M/F)", group: "Identité" },
  // Naissance
  { value: "birthDate", label: "Date de naissance", group: "Naissance" },
  { value: "birthPlace", label: "Lieu de naissance", group: "Naissance" },
  // Décès
  { value: "deathDate", label: "Date de décès", group: "Décès" },
  { value: "deathPlace", label: "Lieu de décès", group: "Décès" },
  // Autre
  { value: "profession", label: "Profession", group: "Autre" },
  { value: "notes", label: "Notes", group: "Autre" },
  // Père
  { value: "fatherFirstName", label: "Prénom du père", group: "Père" },
  { value: "fatherLastName", label: "Nom du père", group: "Père" },
  // Mère
  { value: "motherFirstName", label: "Prénom de la mère", group: "Mère" },
  { value: "motherLastName", label: "Nom de la mère", group: "Mère" },
  // Conjoint
  { value: "spouseFirstName", label: "Prénom du conjoint", group: "Conjoint" },
  { value: "spouseLastName", label: "Nom du conjoint", group: "Conjoint" },
  { value: "marriageDate", label: "Date de mariage", group: "Conjoint" },
  { value: "marriagePlace", label: "Lieu de mariage", group: "Conjoint" },
  // Ignorer
  { value: "ignore", label: "— Ignorer —", group: "" },
];

// ============================================
// PARSING CSV
// ============================================
export function parseCsv(text: string, delimiter?: string): CsvParseResult {
  const errors: string[] = [];

  // Détecter le délimiteur
  const detectedDelimiter = delimiter ?? detectDelimiter(text);

  // Séparer les lignes (gérer \r\n et \n)
  const lines = text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .filter((line) => line.trim() !== "");

  if (lines.length === 0) {
    return { headers: [], rows: [], totalRows: 0, errors: ["Fichier vide"] };
  }

  // Parser la première ligne comme headers
  const headers = parseCsvLine(lines[0], detectedDelimiter).map((h) =>
    h.trim()
  );

  if (headers.length === 0) {
    return {
      headers: [],
      rows: [],
      totalRows: 0,
      errors: ["Impossible de lire les en-têtes"],
    };
  }

  // Parser les lignes de données
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    try {
      const values = parseCsvLine(lines[i], detectedDelimiter);

      const row: Record<string, string> = {};
      headers.forEach((header, index) => {
        row[header] = (values[index] ?? "").trim();
      });

      // Ignorer les lignes totalement vides
      const hasData = Object.values(row).some((v) => v !== "");
      if (hasData) {
        rows.push(row);
      }
    } catch {
      errors.push(`Erreur à la ligne ${i + 1}`);
    }
  }

  return {
    headers,
    rows,
    totalRows: rows.length,
    errors,
  };
}

// Détecter le délimiteur (virgule, point-virgule, tabulation)
function detectDelimiter(text: string): string {
  const firstLine = text.split("\n")[0] ?? "";

  const counts: Record<string, number> = {
    ",": (firstLine.match(/,/g) || []).length,
    ";": (firstLine.match(/;/g) || []).length,
    "\t": (firstLine.match(/\t/g) || []).length,
  };

  let best = ",";
  let max = 0;
  for (const [delim, count] of Object.entries(counts)) {
    if (count > max) {
      max = count;
      best = delim;
    }
  }

  return best;
}

// Parser une ligne CSV (gestion des guillemets)
function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const next = line[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        current += '"';
        i++; // Skip next quote
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === delimiter) {
        result.push(current);
        current = "";
      } else {
        current += char;
      }
    }
  }

  result.push(current);
  return result;
}

// ============================================
// AUTO-MAPPING
// ============================================
export function autoMapColumns(headers: string[]): ColumnMapping[] {
  const mappings: ColumnMapping[] = [];

  const patterns: Record<PersonField, RegExp[]> = {
    firstName: [/pr[eé]nom/i, /first.?name/i, /given/i, /forename/i],
    lastName: [/^nom$/i, /last.?name/i, /surname/i, /family.?name/i, /patronyme/i],
    birthName: [/nom.?(de)?.?naissance/i, /maiden/i, /birth.?name/i, /n[eé]e?$/i],
    gender: [/genre/i, /sexe/i, /gender/i, /sex$/i],
    birthDate: [/date.?(de)?.?naissance/i, /birth.?date/i, /n[eé].*le/i, /born/i],
    birthPlace: [/lieu.?(de)?.?naissance/i, /birth.?place/i, /n[eé].*[àa]/i],
    deathDate: [/date.?(de)?.?d[eé]c[eè]s/i, /death.?date/i, /mort/i, /died/i],
    deathPlace: [/lieu.?(de)?.?d[eé]c[eè]s/i, /death.?place/i, /d[eé]c[eé]d[eé]/i],
    profession: [/profession/i, /m[eé]tier/i, /occupation/i, /job/i, /emploi/i],
    notes: [/notes?/i, /remarques?/i, /comments?/i, /observations?/i],
    fatherFirstName: [/pr[eé]nom.?(du)?.?p[eè]re/i, /father.?first/i],
    fatherLastName: [/nom.?(du)?.?p[eè]re/i, /father.?last/i, /father.?name/i],
    motherFirstName: [/pr[eé]nom.?(de)?.?(la)?.?m[eè]re/i, /mother.?first/i],
    motherLastName: [/nom.?(de)?.?(la)?.?m[eè]re/i, /mother.?last/i, /mother.?name/i],
    spouseFirstName: [/pr[eé]nom.?(du)?.?conjoint/i, /spouse.?first/i],
    spouseLastName: [/nom.?(du)?.?conjoint/i, /spouse.?last/i],
    marriageDate: [/date.?(de)?.?mariage/i, /marriage.?date/i, /wedding/i],
    marriagePlace: [/lieu.?(de)?.?mariage/i, /marriage.?place/i],
    ignore: [],
  };

  for (const header of headers) {
    let matched: PersonField = "ignore";

    for (const [field, regexes] of Object.entries(patterns)) {
      if (field === "ignore") continue;
      for (const regex of regexes) {
        if (regex.test(header)) {
          matched = field as PersonField;
          break;
        }
      }
      if (matched !== "ignore") break;
    }

    mappings.push({ csvColumn: header, targetField: matched });
  }

  return mappings;
}

// ============================================
// NORMALISATION DES DONNÉES
// ============================================
export function normalizeGender(value: string): string {
  const v = value.trim().toUpperCase();
  if (["M", "H", "MALE", "HOMME", "MASCULIN"].includes(v)) return "MALE";
  if (["F", "FEMALE", "FEMME", "FÉMININ", "FEMININ"].includes(v)) return "FEMALE";
  return "UNKNOWN";
}

export function normalizeDate(value: string): string | null {
  if (!value || value.trim() === "") return null;

  const v = value.trim();

  // Déjà au bon format (YYYY, YYYY-MM, YYYY-MM-DD)
  if (/^\d{4}(-\d{2})?(-\d{2})?$/.test(v)) return v;

  // Format DD/MM/YYYY ou DD-MM-YYYY
  const dmyMatch = v.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, "0");
    const month = dmyMatch[2].padStart(2, "0");
    const year = dmyMatch[3];
    return `${year}-${month}-${day}`;
  }

  // Format MM/DD/YYYY (américain — moins prioritaire)
  // On suppose DD/MM/YYYY en priorité

  // Juste une année
  if (/^\d{4}$/.test(v)) return v;

  // Année avec circa
  const circaMatch = v.match(/(?:vers|circa|ca\.?|~)\s*(\d{4})/i);
  if (circaMatch) return circaMatch[1];

  return v; // Retourner tel quel si pas reconnu
}

// ============================================
// TRANSFORMATION DES DONNÉES POUR L'API
// ============================================
export interface ImportPerson {
  firstName: string;
  lastName: string;
  birthName: string | null;
  gender: string;
  birthDate: string | null;
  birthPlace: string | null;
  deathDate: string | null;
  deathPlace: string | null;
  profession: string | null;
  notes: string | null;
  // Relations
  fatherFirstName: string | null;
  fatherLastName: string | null;
  motherFirstName: string | null;
  motherLastName: string | null;
  spouseFirstName: string | null;
  spouseLastName: string | null;
  marriageDate: string | null;
  marriagePlace: string | null;
}

export function transformRow(
  row: Record<string, string>,
  mappings: ColumnMapping[]
): ImportPerson | null {
  const data: Record<string, string | null> = {};

  for (const mapping of mappings) {
    if (!mapping.targetField || mapping.targetField === "ignore") continue;
    data[mapping.targetField] = row[mapping.csvColumn]?.trim() || null;
  }

  // firstName et lastName sont requis
  if (!data.firstName || !data.lastName) return null;

  return {
    firstName: data.firstName!,
    lastName: (data.lastName ?? "").toUpperCase(),
    birthName: data.birthName ? data.birthName.toUpperCase() : null,
    gender: data.gender ? normalizeGender(data.gender) : "UNKNOWN",
    birthDate: data.birthDate ? normalizeDate(data.birthDate) : null,
    birthPlace: data.birthPlace || null,
    deathDate: data.deathDate ? normalizeDate(data.deathDate) : null,
    deathPlace: data.deathPlace || null,
    profession: data.profession || null,
    notes: data.notes || null,
    fatherFirstName: data.fatherFirstName || null,
    fatherLastName: data.fatherLastName
      ? data.fatherLastName.toUpperCase()
      : null,
    motherFirstName: data.motherFirstName || null,
    motherLastName: data.motherLastName
      ? data.motherLastName.toUpperCase()
      : null,
    spouseFirstName: data.spouseFirstName || null,
    spouseLastName: data.spouseLastName
      ? data.spouseLastName.toUpperCase()
      : null,
    marriageDate: data.marriageDate ? normalizeDate(data.marriageDate) : null,
    marriagePlace: data.marriagePlace || null,
  };
}