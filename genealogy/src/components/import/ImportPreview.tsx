"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ImportPerson } from "@/lib/csv-parser";

interface ImportPreviewProps {
  persons: ImportPerson[];
  totalRows: number;
}

export function ImportPreview({ persons, totalRows }: ImportPreviewProps) {
  const previewCount = Math.min(persons.length, 20);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Aperçu de {previewCount} sur {totalRows} personnes à importer
        </p>
        <Badge variant="secondary">{totalRows} personnes</Badge>
      </div>

      <ScrollArea className="h-[400px] rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[30px]">#</TableHead>
              <TableHead>Nom</TableHead>
              <TableHead>Genre</TableHead>
              <TableHead>Naissance</TableHead>
              <TableHead>Décès</TableHead>
              <TableHead>Père</TableHead>
              <TableHead>Mère</TableHead>
              <TableHead>Conjoint</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {persons.slice(0, previewCount).map((p, i) => (
              <TableRow key={i}>
                <TableCell className="text-xs text-muted-foreground">
                  {i + 1}
                </TableCell>
                <TableCell className="font-medium">
                  {p.firstName} {p.lastName}
                  {p.birthName && (
                    <span className="text-xs text-muted-foreground ml-1">
                      (née {p.birthName})
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <span
                    className={
                      p.gender === "MALE"
                        ? "text-blue-500"
                        : p.gender === "FEMALE"
                          ? "text-pink-500"
                          : "text-gray-400"
                    }
                  >
                    {p.gender === "MALE"
                      ? "♂"
                      : p.gender === "FEMALE"
                        ? "♀"
                        : "?"}
                  </span>
                </TableCell>
                <TableCell className="text-xs">
                  {p.birthDate && <div>{p.birthDate}</div>}
                  {p.birthPlace && (
                    <div className="text-muted-foreground">{p.birthPlace}</div>
                  )}
                  {!p.birthDate && !p.birthPlace && "—"}
                </TableCell>
                <TableCell className="text-xs">
                  {p.deathDate && <div>{p.deathDate}</div>}
                  {p.deathPlace && (
                    <div className="text-muted-foreground">{p.deathPlace}</div>
                  )}
                  {!p.deathDate && !p.deathPlace && "—"}
                </TableCell>
                <TableCell className="text-xs">
                  {p.fatherFirstName
                    ? `${p.fatherFirstName} ${p.fatherLastName ?? ""}`
                    : "—"}
                </TableCell>
                <TableCell className="text-xs">
                  {p.motherFirstName
                    ? `${p.motherFirstName} ${p.motherLastName ?? ""}`
                    : "—"}
                </TableCell>
                <TableCell className="text-xs">
                  {p.spouseFirstName
                    ? `${p.spouseFirstName} ${p.spouseLastName ?? ""}`
                    : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  );
}