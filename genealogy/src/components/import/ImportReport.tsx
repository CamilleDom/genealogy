"use client";

import { CheckCircle2, XCircle, SkipForward, Users, Heart, UserPlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface ImportReportProps {
  result: {
    personsCreated: number;
    personsSkipped: number;
    familiesCreated: number;
    parentPersonsCreated?: number;
    errors: string[];
    details: {
      name: string;
      status: "created" | "skipped" | "error";
      message?: string;
    }[];
  };
  onReset: () => void;
}

export function ImportReport({ result, onReset }: ImportReportProps) {
  return (
    <div className="space-y-6">
      {/* Résumé */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              Créées
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {result.personsCreated}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-blue-500" />
              Parents créés
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {result.parentPersonsCreated ?? 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <SkipForward className="h-4 w-4 text-amber-500" />
              Ignorées
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {result.personsSkipped}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Heart className="h-4 w-4 text-pink-500" />
              Familles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-pink-600">
              {result.familiesCreated}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-500" />
              Erreurs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {result.errors.length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Détails */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Détails de l&apos;import</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[300px]">
            <div className="space-y-1">
              {result.details.map((detail, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 py-1.5 px-2 rounded text-sm"
                >
                  {detail.status === "created" && (
                    <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                  )}
                  {detail.status === "skipped" && (
                    <SkipForward className="h-4 w-4 text-amber-500 flex-shrink-0" />
                  )}
                  {detail.status === "error" && (
                    <XCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
                  )}
                  <span className="font-medium">{detail.name}</span>
                  {detail.message && (
                    <span className="text-xs text-muted-foreground">
                      — {detail.message}
                    </span>
                  )}
                  <Badge
                    variant="outline"
                    className={`ml-auto text-[10px] ${
                      detail.status === "created"
                        ? "text-green-600 border-green-200"
                        : detail.status === "skipped"
                          ? "text-amber-600 border-amber-200"
                          : "text-red-600 border-red-200"
                    }`}
                  >
                    {detail.status === "created"
                      ? "Créé"
                      : detail.status === "skipped"
                        ? "Ignoré"
                        : "Erreur"}
                  </Badge>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Erreurs détaillées */}
      {result.errors.length > 0 && (
        <Card className="border-red-200 dark:border-red-800">
          <CardHeader>
            <CardTitle className="text-lg text-red-600">Erreurs</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1 text-sm text-red-600">
              {result.errors.map((error, i) => (
                <li key={i} className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  {error}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <Button onClick={onReset} variant="outline">
          Nouvel import
        </Button>
        <Link href="/people">
          <Button>
            <Users className="h-4 w-4 mr-2" />
            Voir les personnes
          </Button>
        </Link>
      </div>
    </div>
  );
}