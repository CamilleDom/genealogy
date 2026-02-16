"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { X, MapPin, Briefcase, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { PersonFull } from "@/types";

interface PersonDetailPanelProps {
  personId: string | null;
  onClose: () => void;
  onNavigate: (id: string) => void;
}

export function PersonDetailPanel({
  personId,
  onClose,
  onNavigate,
}: PersonDetailPanelProps) {
  const [person, setPerson] = useState<PersonFull | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!personId) {
      setPerson(null);
      return;
    }

    async function fetchPerson() {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/people/${personId}`);
        if (response.ok) {
          const data = await response.json();
          setPerson(data);
        }
      } catch {
        console.error("Erreur chargement personne");
      } finally {
        setIsLoading(false);
      }
    }

    fetchPerson();
  }, [personId]);

  if (!personId) return null;

  const genderColor = person?.gender === "MALE"
    ? "text-blue-500"
    : person?.gender === "FEMALE"
      ? "text-pink-500"
      : "text-gray-400";

  const formatDate = (date: string | null) => date ?? "?";

  return (
    <div className="w-80 border-l bg-card flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="font-semibold text-sm">Détails</h3>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : person ? (
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-4">
            {/* Nom */}
            <div className="text-center">
              <p className={cn("text-2xl mb-1", genderColor)}>
                {person.gender === "MALE" ? "♂" : person.gender === "FEMALE" ? "♀" : "?"}
              </p>
              <h2 className="text-lg font-bold">
                {person.firstName} {person.lastName}
              </h2>
              {person.birthName && person.birthName !== person.lastName && (
                <p className="text-sm text-muted-foreground">née {person.birthName}</p>
              )}
              <p className="text-sm text-muted-foreground mt-1">
                {formatDate(person.birthDate)}
                {person.deathDate ? ` – ${formatDate(person.deathDate)}` : ""}
              </p>
              {!person.deathDate && person.birthDate && (
                <Badge variant="outline" className="text-[10px] text-green-600 border-green-200 mt-1">
                  En vie
                </Badge>
              )}
            </div>

            <Separator />

            {/* Lieux */}
            {(person.birthPlace || person.deathPlace) && (
              <div className="space-y-2">
                {person.birthPlace && (
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Naissance</p>
                      <p>{person.birthPlace}</p>
                    </div>
                  </div>
                )}
                {person.deathPlace && (
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Décès</p>
                      <p>{person.deathPlace}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profession */}
            {person.profession && (
              <div className="flex items-center gap-2 text-sm">
                <Briefcase className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span>{person.profession}</span>
              </div>
            )}

            <Separator />

            {/* Famille d'origine */}
            {person.childInFamilies.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Parents
                </p>
                {person.childInFamilies.map((cf) => (
                  <div key={cf.id} className="space-y-1">
                    {cf.family.husband && (
                      <button
                        onClick={() => onNavigate(cf.family.husband!.id)}
                        className="flex items-center gap-2 text-sm hover:text-primary transition-colors w-full text-left"
                      >
                        <span className="text-blue-500">♂</span>
                        {cf.family.husband.firstName} {cf.family.husband.lastName}
                      </button>
                    )}
                    {cf.family.wife && (
                      <button
                        onClick={() => onNavigate(cf.family.wife!.id)}
                        className="flex items-center gap-2 text-sm hover:text-primary transition-colors w-full text-left"
                      >
                        <span className="text-pink-500">♀</span>
                        {cf.family.wife.firstName} {cf.family.wife.lastName}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Unions */}
            {(person.familiesAsHusband.length > 0 || person.familiesAsWife.length > 0) && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Unions
                </p>
                {[...person.familiesAsHusband, ...person.familiesAsWife].map((family) => {
                  const spouse =
                    family.husband?.id === person.id ? family.wife : family.husband;

                  return (
                    <div key={family.id} className="space-y-1 pl-2 border-l-2 border-amber-300">
                      {spouse && (
                        <button
                          onClick={() => onNavigate(spouse.id)}
                          className="flex items-center gap-2 text-sm hover:text-primary transition-colors"
                        >
                          💍
                          {spouse.firstName} {spouse.lastName}
                        </button>
                      )}
                      {family.marriageDate && (
                        <p className="text-[11px] text-muted-foreground">
                          Mariage : {family.marriageDate}
                        </p>
                      )}
                      {family.children.length > 0 && (
                        <div className="pl-3 space-y-0.5">
                          {family.children.map((child) => (
                            <button
                              key={child.id}
                              onClick={() => onNavigate(child.person.id)}
                              className="flex items-center gap-1.5 text-xs hover:text-primary transition-colors"
                            >
                              <span
                                className={
                                  child.person.gender === "MALE"
                                    ? "text-blue-500"
                                    : child.person.gender === "FEMALE"
                                      ? "text-pink-500"
                                      : "text-gray-400"
                                }
                              >
                                {child.person.gender === "MALE" ? "♂" : "♀"}
                              </span>
                              {child.person.firstName} {child.person.lastName}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <Separator />

            {/* Lien vers fiche complète */}
            <Link
              href={`/people/${person.id}`}
              className="flex items-center justify-center gap-2 text-sm text-primary hover:underline"
            >
              <ExternalLink className="h-4 w-4" />
              Voir la fiche complète
            </Link>
          </div>
        </ScrollArea>
      ) : null}
    </div>
  );
}