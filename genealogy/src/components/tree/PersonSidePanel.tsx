"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  X,
  MapPin,
  Briefcase,
  ExternalLink,
  Loader2,
  Calendar,
  Heart,
  Users,
  TreePine,
  Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useTreeStore } from "@/stores/tree-store";
import type { PersonFull } from "@/types";

export function PersonSidePanel() {
  const { selectedPersonId, deselectPerson, navigateTo, sidePanelOpen } =
    useTreeStore();
  const [person, setPerson] = useState<PersonFull | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!selectedPersonId) {
      setPerson(null);
      return;
    }

    let cancelled = false;

    async function fetchPerson() {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/people/${selectedPersonId}`);
        if (response.ok && !cancelled) {
          const data = await response.json();
          setPerson(data);
        }
      } catch {
        console.error("Erreur chargement personne");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchPerson();
    return () => {
      cancelled = true;
    };
  }, [selectedPersonId]);

  if (!sidePanelOpen || !selectedPersonId) return null;

  const genderColor =
    person?.gender === "MALE"
      ? "text-blue-500"
      : person?.gender === "FEMALE"
        ? "text-pink-500"
        : "text-gray-400";

  const genderBg =
    person?.gender === "MALE"
      ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
      : person?.gender === "FEMALE"
        ? "bg-pink-100 dark:bg-pink-900 text-pink-700 dark:text-pink-300"
        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300";

  const initials = person
    ? ((person.firstName?.[0] ?? "") + (person.lastName?.[0] ?? "")).toUpperCase()
    : "?";

  const formatDate = (date: string | null) => date ?? "?";
  const formatYear = (date: string | null) =>
    date ? date.substring(0, 4) : null;

  const handleNavigate = (id: string) => {
    navigateTo(id);
    useTreeStore.getState().selectPerson(id);
  };

  // Toutes les unions
  const allUnions = person
    ? [...(person.familiesAsHusband ?? []), ...(person.familiesAsWife ?? [])]
    : [];

  return (
    <div
      className={cn(
        "w-80 border-l bg-card flex flex-col h-full transition-all duration-300",
        "animate-in slide-in-from-right-5"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b">
        <h3 className="font-semibold text-sm">Détails</h3>
        <div className="flex items-center gap-1">
          {person && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => navigateTo(person.id)}
              title="Recentrer sur cette personne"
            >
              <TreePine className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={deselectPerson}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : person ? (
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-4">
            {/* Identité */}
            <div className="flex flex-col items-center text-center">
              <Avatar className={cn("h-20 w-20 text-xl mb-3", genderBg)}>
                <AvatarImage src={person.photoUrl ?? undefined} />
                <AvatarFallback className={genderBg}>
                  {initials}
                </AvatarFallback>
              </Avatar>

              <h2 className="text-lg font-bold leading-tight">
                {person.firstName}{" "}
                <span className="font-extrabold">{person.lastName}</span>
              </h2>

              {person.birthName && person.birthName !== person.lastName && (
                <p className="text-sm text-muted-foreground">
                  née {person.birthName}
                </p>
              )}

              {/* Dates */}
              <div className="flex items-center gap-1.5 mt-2 text-sm text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <span>
                  {formatDate(person.birthDate)}
                  {person.deathDate
                    ? ` – ${formatDate(person.deathDate)}`
                    : ""}
                </span>
              </div>

              {/* Badge vivant */}
              {!person.deathDate && person.birthDate && (
                <Badge
                  variant="outline"
                  className="text-[10px] text-green-600 border-green-200 dark:border-green-800 mt-1.5"
                >
                  En vie
                </Badge>
              )}
            </div>

            <Separator />

            {/* Lieux */}
            {(person.birthPlace || person.deathPlace) && (
              <div className="space-y-2.5">
                {person.birthPlace && (
                  <div className="flex items-start gap-2.5 text-sm">
                    <div className="mt-0.5 rounded-full bg-green-100 dark:bg-green-900 p-1">
                      <MapPin className="h-3 w-3 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">
                        Naissance
                      </p>
                      <p className="text-sm">{person.birthPlace}</p>
                    </div>
                  </div>
                )}
                {person.deathPlace && (
                  <div className="flex items-start gap-2.5 text-sm">
                    <div className="mt-0.5 rounded-full bg-red-100 dark:bg-red-900 p-1">
                      <MapPin className="h-3 w-3 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">
                        Décès
                      </p>
                      <p className="text-sm">{person.deathPlace}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profession */}
            {person.profession && (
              <div className="flex items-center gap-2.5 text-sm">
                <div className="rounded-full bg-purple-100 dark:bg-purple-900 p-1">
                  <Briefcase className="h-3 w-3 text-purple-600 dark:text-purple-400" />
                </div>
                <span>{person.profession}</span>
              </div>
            )}

            {(person.birthPlace ||
              person.deathPlace ||
              person.profession) && <Separator />}

            {/* Famille d'origine */}
            {person.childInFamilies && person.childInFamilies.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  Parents
                </p>
                {person.childInFamilies.map((cf) => (
                  <div key={cf.id} className="space-y-1 pl-1">
                    {cf.family.husband && (
                      <button
                        onClick={() => handleNavigate(cf.family.husband!.id)}
                        className="flex items-center gap-2 text-sm hover:text-primary transition-colors w-full text-left rounded-md px-2 py-1 hover:bg-accent"
                      >
                        <span className="text-blue-500 text-xs">♂</span>
                        <span>
                          {cf.family.husband.firstName}{" "}
                          {cf.family.husband.lastName}
                        </span>
                        {cf.family.husband.birthDate && (
                          <span className="text-[10px] text-muted-foreground ml-auto">
                            {formatYear(cf.family.husband.birthDate)}
                          </span>
                        )}
                      </button>
                    )}
                    {cf.family.wife && (
                      <button
                        onClick={() => handleNavigate(cf.family.wife!.id)}
                        className="flex items-center gap-2 text-sm hover:text-primary transition-colors w-full text-left rounded-md px-2 py-1 hover:bg-accent"
                      >
                        <span className="text-pink-500 text-xs">♀</span>
                        <span>
                          {cf.family.wife.firstName} {cf.family.wife.lastName}
                        </span>
                        {cf.family.wife.birthDate && (
                          <span className="text-[10px] text-muted-foreground ml-auto">
                            {formatYear(cf.family.wife.birthDate)}
                          </span>
                        )}
                      </button>
                    )}

                    {/* Frères et sœurs */}
                    {cf.family.children && cf.family.children.length > 1 && (
                      <div className="pl-4 pt-1 space-y-0.5">
                        <p className="text-[10px] text-muted-foreground font-medium">
                          Fratrie :
                        </p>
                        {cf.family.children
                          .filter((c) => c.person.id !== person.id)
                          .map((sibling) => (
                            <button
                              key={sibling.id}
                              onClick={() =>
                                handleNavigate(sibling.person.id)
                              }
                              className="flex items-center gap-1.5 text-xs hover:text-primary transition-colors w-full text-left rounded px-1.5 py-0.5 hover:bg-accent"
                            >
                              <span
                                className={
                                  sibling.person.gender === "MALE"
                                    ? "text-blue-500"
                                    : "text-pink-500"
                                }
                              >
                                {sibling.person.gender === "MALE"
                                  ? "♂"
                                  : "♀"}
                              </span>
                              {sibling.person.firstName}{" "}
                              {sibling.person.lastName}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Unions */}
            {allUnions.length > 0 && (
              <>
                <Separator />
                <div className="space-y-3">
                  <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Heart className="h-3.5 w-3.5" />
                    Union{allUnions.length > 1 ? "s" : ""}
                  </p>

                  {allUnions.map((family) => {
                    const spouse =
                      family.husband?.id === person.id
                        ? family.wife
                        : family.husband;

                    return (
                      <div
                        key={family.id}
                        className="space-y-1.5 pl-2 border-l-2 border-amber-300 dark:border-amber-700"
                      >
                        {spouse && (
                          <button
                            onClick={() => handleNavigate(spouse.id)}
                            className="flex items-center gap-2 text-sm hover:text-primary transition-colors w-full text-left rounded-md px-2 py-1 hover:bg-accent"
                          >
                            <span className="text-amber-500">💍</span>
                            <span className="font-medium">
                              {spouse.firstName} {spouse.lastName}
                            </span>
                          </button>
                        )}

                        {family.marriageDate && (
                          <p className="text-[11px] text-muted-foreground px-2">
                            Mariage : {family.marriageDate}
                            {family.marriagePlace &&
                              ` — ${family.marriagePlace}`}
                          </p>
                        )}

                        {/* Enfants */}
                        {family.children && family.children.length > 0 && (
                          <div className="pl-3 space-y-0.5">
                            <p className="text-[10px] text-muted-foreground font-medium">
                              Enfants :
                            </p>
                            {family.children.map((child) => (
                              <button
                                key={child.id}
                                onClick={() =>
                                  handleNavigate(child.person.id)
                                }
                                className="flex items-center gap-1.5 text-xs hover:text-primary transition-colors w-full text-left rounded px-1.5 py-0.5 hover:bg-accent"
                              >
                                <span
                                  className={
                                    child.person.gender === "MALE"
                                      ? "text-blue-500"
                                      : "text-pink-500"
                                  }
                                >
                                  {child.person.gender === "MALE"
                                    ? "♂"
                                    : "♀"}
                                </span>
                                {child.person.firstName}{" "}
                                {child.person.lastName}
                                {child.person.birthDate && (
                                  <span className="text-[10px] text-muted-foreground ml-auto">
                                    {formatYear(child.person.birthDate)}
                                  </span>
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* Notes */}
            {person.notes && (
              <>
                <Separator />
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Notes
                  </p>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {person.notes}
                  </p>
                </div>
              </>
            )}

            <Separator />

            {/* Actions */}
            <div className="flex gap-2">
              <Link href={`/people/${person.id}`} className="flex-1">
                <Button variant="outline" size="sm" className="w-full">
                  <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                  Fiche complète
                </Button>
              </Link>
              <Link href={`/people/${person.id}?edit=true`} className="flex-1">
                <Button variant="outline" size="sm" className="w-full">
                  <Pencil className="h-3.5 w-3.5 mr-1.5" />
                  Modifier
                </Button>
              </Link>
            </div>
          </div>
        </ScrollArea>
      ) : null}
    </div>
  );
}