"use client";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CheckCircle2, AlertCircle } from "lucide-react";
import type { ColumnMapping, PersonField } from "@/lib/csv-parser";
import { PERSON_FIELDS } from "@/lib/csv-parser";

interface ColumnMapperProps {
  mappings: ColumnMapping[];
  onMappingChange: (index: number, targetField: PersonField) => void;
  sampleData: Record<string, string>[];
}

export function ColumnMapper({
  mappings,
  onMappingChange,
  sampleData,
}: ColumnMapperProps) {
  const hasFirstName = mappings.some((m) => m.targetField === "firstName");
  const hasLastName = mappings.some((m) => m.targetField === "lastName");
  const isValid = hasFirstName && hasLastName;

  // Grouper les champs
  const groups = PERSON_FIELDS.reduce(
    (acc, field) => {
      if (!field.group) return acc;
      if (!acc[field.group]) acc[field.group] = [];
      acc[field.group].push(field);
      return acc;
    },
    {} as Record<string, typeof PERSON_FIELDS>
  );

  return (
    <div className="space-y-4">
      {/* Statut de validité */}
      <div
        className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
          isValid
            ? "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-300"
            : "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300"
        }`}
      >
        {isValid ? (
          <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
        ) : (
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
        )}
        <span>
          {isValid
            ? "Mapping valide — Prénom et Nom sont assignés"
            : "Vous devez au minimum assigner le Prénom et le Nom"}
        </span>
      </div>

      {/* Table de mapping */}
      <div className="rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[200px]">Colonne CSV</TableHead>
              <TableHead className="w-[250px]">Champ cible</TableHead>
              <TableHead>Aperçu (3 premières lignes)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mappings.map((mapping, index) => (
              <TableRow key={mapping.csvColumn}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <code className="text-xs bg-secondary px-1.5 py-0.5 rounded">
                      {mapping.csvColumn}
                    </code>
                  </div>
                </TableCell>
                <TableCell>
                  <Select
                    value={mapping.targetField ?? "ignore"}
                    onValueChange={(v) =>
                      onMappingChange(index, v as PersonField)
                    }
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ignore">
                        <span className="text-muted-foreground">— Ignorer —</span>
                      </SelectItem>
                      {Object.entries(groups).map(([group, fields]) => (
                        <SelectGroup key={group}>
                          <SelectLabel>{group}</SelectLabel>
                          {fields.map((field) => (
                            <SelectItem key={field.value} value={field.value}>
                              {field.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {sampleData.slice(0, 3).map((row, rowIdx) => (
                      <Badge
                        key={rowIdx}
                        variant="secondary"
                        className="text-[11px] font-normal max-w-[150px] truncate"
                      >
                        {row[mapping.csvColumn] || "—"}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}