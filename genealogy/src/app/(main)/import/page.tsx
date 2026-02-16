import { Upload } from "lucide-react";
import { CsvImporter } from "@/components/import/CsvImporter";

export default function ImportPage() {
  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-purple-50 dark:bg-purple-950 p-2.5">
          <Upload className="h-6 w-6 text-purple-600 dark:text-purple-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Import</h1>
          <p className="text-sm text-muted-foreground">
            Importez des données depuis un fichier CSV
          </p>
        </div>
      </div>

      {/* Aide */}
      <div className="rounded-lg border bg-secondary/30 p-4 text-sm space-y-2">
        <p className="font-medium">Format attendu :</p>
        <ul className="list-disc list-inside text-muted-foreground space-y-1">
          <li>Fichier CSV avec une ligne d&apos;en-têtes</li>
          <li>Séparateur : virgule, point-virgule ou tabulation (détecté automatiquement)</li>
          <li>Encodage UTF-8 recommandé</li>
          <li>Au minimum les colonnes <strong>Prénom</strong> et <strong>Nom</strong></li>
          <li>Dates au format AAAA-MM-JJ, JJ/MM/AAAA ou AAAA</li>
          <li>Genre : M/F, H/F, Homme/Femme, Male/Female</li>
        </ul>
        <p className="font-medium mt-3">Exemple :</p>
        <code className="block bg-card border rounded p-2 text-xs overflow-x-auto">
          Prénom;Nom;Genre;Date naissance;Lieu naissance;Date décès;Profession;Prénom père;Nom père;Prénom mère;Nom mère
          <br />
          Jean;DUPONT;M;1850-03-15;Lyon;1920-11-22;Menuisier;Pierre;DUPONT;Marie;MARTIN
          <br />
          Marie;MARTIN;F;1855;Villeurbanne;;;Jacques;MARTIN;Anne;PETIT
        </code>
      </div>

      {/* Importeur */}
      <CsvImporter />
    </div>
  );
}