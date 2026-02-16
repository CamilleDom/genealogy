import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Users, Heart, TreePine, Calendar, TrendingUp, MapPin } from "lucide-react";
import Link from "next/link";

interface PersonRow {
  id: string;
  firstName: string;
  lastName: string;
  gender: string;
  birthDate: string | null;
  birthPlace: string | null;
  deathDate: string | null;
  profession: string | null;
}

interface FamilyRow {
  id: string;
  marriageDate: string | null;
  marriagePlace: string | null;
  husband: { firstName: string; lastName: string } | null;
  wife: { firstName: string; lastName: string } | null;
}

export default async function DashboardPage() {
  let peopleCount = 0;
  let familiesCount = 0;
  let eventsCount = 0;
  let livingCount = 0;
  let recentPeople: PersonRow[] = [];
  let recentFamilies: FamilyRow[] = [];
  let oldestPerson: PersonRow | null = null;

  try {
    peopleCount = await prisma.person.count();
    familiesCount = await prisma.family.count();
    eventsCount = await prisma.event.count();
    livingCount = await prisma.person.count({
      where: { deathDate: null },
    });

    recentPeople = await prisma.person.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        gender: true,
        birthDate: true,
        birthPlace: true,
        deathDate: true,
        profession: true,
      },
    });

    recentFamilies = await prisma.family.findMany({
      orderBy: { createdAt: "desc" },
      take: 3,
      select: {
        id: true,
        marriageDate: true,
        marriagePlace: true,
        husband: {
          select: { firstName: true, lastName: true },
        },
        wife: {
          select: { firstName: true, lastName: true },
        },
      },
    });

    // Personne la plus ancienne
    const oldest = await prisma.person.findMany({
      where: { birthDate: { not: null } },
      orderBy: { birthDate: "asc" },
      take: 1,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        gender: true,
        birthDate: true,
        birthPlace: true,
        deathDate: true,
        profession: true,
      },
    });
    oldestPerson = oldest[0] ?? null;
  } catch (error) {
    console.error("Erreur de connexion à la base :", error);
  }

  const genderSymbol = (gender: string) => {
    switch (gender) {
      case "MALE": return "♂";
      case "FEMALE": return "♀";
      default: return "?";
    }
  };

  const genderColor = (gender: string) => {
    switch (gender) {
      case "MALE": return "text-blue-500";
      case "FEMALE": return "text-pink-500";
      default: return "text-gray-400";
    }
  };

  const formatYear = (date: string | null) => {
    if (!date) return null;
    return date.substring(0, 4);
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Vue d&apos;ensemble de votre généalogie
        </p>
      </div>

      {/* Cartes statistiques */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Personnes
            </CardTitle>
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950 p-2">
              <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{peopleCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              dont {livingCount} en vie
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Familles
            </CardTitle>
            <div className="rounded-lg bg-pink-50 dark:bg-pink-950 p-2">
              <Heart className="h-4 w-4 text-pink-600 dark:text-pink-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{familiesCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              unions enregistrées
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Événements
            </CardTitle>
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950 p-2">
              <Calendar className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{eventsCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              événements de vie
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Arbre
            </CardTitle>
            <div className="rounded-lg bg-green-50 dark:bg-green-950 p-2">
              <TreePine className="h-4 w-4 text-green-600 dark:text-green-400" />
            </div>
          </CardHeader>
          <CardContent>
            <Link
              href="/tree"
              className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1"
            >
              Voir l&apos;arbre
              <span className="text-lg">→</span>
            </Link>
            {oldestPerson && (
              <p className="text-xs text-muted-foreground mt-1">
                Depuis {formatYear(oldestPerson.birthDate)}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Grille : Personnes récentes + Familles récentes */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Dernières personnes — 2/3 de la largeur */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Dernières personnes ajoutées</CardTitle>
            <Link
              href="/people"
              className="text-sm text-primary hover:underline"
            >
              Voir tout →
            </Link>
          </CardHeader>
          <CardContent>
            {recentPeople.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground mb-2">
                  Aucune personne enregistrée
                </p>
                <Link
                  href="/people"
                  className="text-sm text-primary hover:underline"
                >
                  Ajouter la première personne →
                </Link>
              </div>
            ) : (
              <div className="space-y-1">
                {recentPeople.map((person: PersonRow) => (
                  <Link
                    key={person.id}
                    href={`/people/${person.id}`}
                    className="flex items-center justify-between rounded-lg border p-3 transition-all hover:bg-accent hover:shadow-sm group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Indicateur genre */}
                      <span
                        className={`text-xl flex-shrink-0 ${genderColor(person.gender)}`}
                      >
                        {genderSymbol(person.gender)}
                      </span>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium truncate">
                            {person.firstName} {person.lastName}
                          </span>
                          {person.deathDate === null && person.birthDate && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-green-600 border-green-200 dark:border-green-800">
                              En vie
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                          {person.birthDate && (
                            <span>
                              {formatYear(person.birthDate)}
                              {person.deathDate
                                ? ` – ${formatYear(person.deathDate)}`
                                : ""}
                            </span>
                          )}
                          {person.birthPlace && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-0.5 truncate">
                                <MapPin className="h-3 w-3 flex-shrink-0" />
                                {person.birthPlace}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Profession */}
                    {person.profession && (
                      <span className="hidden sm:block text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-md ml-2 flex-shrink-0">
                        {person.profession}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Familles récentes — 1/3 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Dernières familles</CardTitle>
            <Link
              href="/families"
              className="text-sm text-primary hover:underline"
            >
              Voir tout →
            </Link>
          </CardHeader>
          <CardContent>
            {recentFamilies.length === 0 ? (
              <div className="text-center py-8">
                <Heart className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">
                  Aucune famille enregistrée
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentFamilies.map((family: FamilyRow) => (
                  <Link
                    key={family.id}
                    href={`/families/${family.id}`}
                    className="block rounded-lg border p-3 transition-all hover:bg-accent hover:shadow-sm"
                  >
                    <div className="flex items-center gap-1.5 text-sm font-medium">
                      <span>
                        {family.husband
                          ? `${family.husband.firstName} ${family.husband.lastName}`
                          : "?"}
                      </span>
                      <Heart className="h-3 w-3 text-pink-500 flex-shrink-0" />
                      <span>
                        {family.wife
                          ? `${family.wife.firstName} ${family.wife.lastName}`
                          : "?"}
                      </span>
                    </div>

                    {(family.marriageDate || family.marriagePlace) && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                        {family.marriageDate && (
                          <span>💍 {formatYear(family.marriageDate)}</span>
                        )}
                        {family.marriagePlace && (
                          <>
                            <span>•</span>
                            <span className="truncate">
                              {family.marriagePlace}
                            </span>
                          </>
                        )}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Personne la plus ancienne */}
      {oldestPerson && (
        <Card className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border-amber-200 dark:border-amber-800">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-full bg-amber-100 dark:bg-amber-900 p-3">
              <TrendingUp className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-sm font-medium">Ancêtre le plus ancien</p>
              <Link
                href={`/people/${oldestPerson.id}`}
                className="text-lg font-bold hover:underline"
              >
                {oldestPerson.firstName} {oldestPerson.lastName}
              </Link>
              <p className="text-xs text-muted-foreground">
                {oldestPerson.birthDate && `Né(e) en ${formatYear(oldestPerson.birthDate)}`}
                {oldestPerson.birthPlace && ` à ${oldestPerson.birthPlace}`}
                {oldestPerson.profession && ` • ${oldestPerson.profession}`}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}