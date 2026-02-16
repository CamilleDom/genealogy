"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { FileUploader } from "./FileUploader";
import { ColumnMapper } from "./ColumnMapper";
import { ImportPreview } from "./ImportPreview";
import { ImportReport } from "./ImportReport";
import {
  parseCsv,
  autoMapColumns,
  transformRow,
  type ColumnMapping,
  type PersonField,
  type ImportPerson,
  type CsvParseResult,
} from "@/lib/csv-parser";

type Step = "upload" | "mapping" | "preview" | "importing" | "report";

export function CsvImporter() {
  const [step, setStep] = useState<Step>("upload");
  const [csvData, setCsvData] = useState<CsvParseResult | null>(null);
  const [mappings, setMappings] = useState<ColumnMapping[]>([]);
  const [transformedData, setTransformedData] = useState<ImportPerson[]>([]);
  const [importResult, setImportResult] = useState<{
    personsCreated: number;
    personsSkipped: number;
    familiesCreated: number;
    errors: string[];
    details: { name: string; status: "created" | "skipped" | "error"; message?: string }[];
  } | null>(null);

  // Étape 1 : Charger le fichier
  const handleFileLoaded = (content: string, fileName: string) => {
    const result = parseCsv(content);

    if (result.errors.length > 0) {
      toast.warning(`${result.errors.length} avertissement(s) lors du parsing`);
    }

    if (result.headers.length === 0) {
      toast.error("Impossible de lire les en-têtes du fichier");
      return;
    }

    setCsvData(result);
    const autoMappings = autoMapColumns(result.headers);
    setMappings(autoMappings);
    setStep("mapping");
    toast.success(`${result.totalRows} lignes chargées depuis ${fileName}`);
  };

  // Étape 2 : Valider le mapping
  const handleMappingChange = (index: number, targetField: PersonField) => {
    setMappings((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], targetField };
      return updated;
    });
  };

  const handleValidateMapping = () => {
    if (!csvData) return;

    const hasFirstName = mappings.some((m) => m.targetField === "firstName");
    const hasLastName = mappings.some((m) => m.targetField === "lastName");

    if (!hasFirstName || !hasLastName) {
      toast.error("Vous devez assigner au minimum le Prénom et le Nom");
      return;
    }

    // Transformer toutes les lignes
    const transformed: ImportPerson[] = [];
    let skipped = 0;

    for (const row of csvData.rows) {
      const person = transformRow(row, mappings);
      if (person) {
        transformed.push(person);
      } else {
        skipped++;
      }
    }

    if (skipped > 0) {
      toast.warning(
        `${skipped} ligne(s) ignorée(s) (prénom ou nom manquant)`
      );
    }

    setTransformedData(transformed);
    setStep("preview");
  };

  // Étape 3 : Lancer l'import
  const handleImport = async () => {
    setStep("importing");

    try {
      const response = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persons: transformedData }),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de l'import");
      }

      const result = await response.json();
      setImportResult(result);
      setStep("report");

      toast.success(
        `Import terminé : ${result.personsCreated} personne(s) créée(s)`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erreur lors de l'import"
      );
      setStep("preview");
    }
  };

  // Reset
  const handleReset = () => {
    setCsvData(null);
    setMappings([]);
    setTransformedData([]);
    setImportResult(null);
    setStep("upload");
  };

  // Indicateur d'étapes
  const steps = [
    { key: "upload", label: "1. Fichier" },
    { key: "mapping", label: "2. Mapping" },
    { key: "preview", label: "3. Aperçu" },
    { key: "report", label: "4. Résultat" },
  ];

  const currentStepIndex = steps.findIndex(
    (s) => s.key === (step === "importing" ? "preview" : step)
  );

  return (
    <div className="space-y-6">
      {/* Indicateur d'étapes */}
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s.key} className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                i <= currentStepIndex
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground"
              }`}
            >
              {s.label}
            </div>
            {i < steps.length - 1 && (
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
            )}
          </div>
        ))}
      </div>

      {/* Contenu selon l'étape */}
      {step === "upload" && <FileUploader onFileLoaded={handleFileLoaded} />}

      {step === "mapping" && csvData && (
        <div className="space-y-4">
          <ColumnMapper
            mappings={mappings}
            onMappingChange={handleMappingChange}
            sampleData={csvData.rows}
          />
          <div className="flex justify-between">
            <Button variant="outline" onClick={handleReset}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <Button onClick={handleValidateMapping}>
              Suivant : Aperçu
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {step === "preview" && (
        <div className="space-y-4">
          <ImportPreview
            persons={transformedData}
            totalRows={transformedData.length}
          />
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep("mapping")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour au mapping
            </Button>
            <Button onClick={handleImport}>
              Importer {transformedData.length} personnes
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {step === "importing" && (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
          <p className="text-lg font-medium">Import en cours...</p>
          <p className="text-sm text-muted-foreground">
            {transformedData.length} personnes à traiter
          </p>
        </div>
      )}

      {step === "report" && importResult && (
        <ImportReport result={importResult} onReset={handleReset} />
      )}
    </div>
  );
}