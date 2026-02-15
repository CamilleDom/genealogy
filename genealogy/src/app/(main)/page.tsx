import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Heart, TreePine, Calendar } from "lucide-react";
import Link from "next/link";

interface PersonRow {
  id: string;
  firstName: string;
  lastName: string;
  gender: string;
  birthDate: string | null;
}

export default async function DashboardPage() {
  const peopleCount = await prisma.person.count();
  const familiesCount = await prisma.family.count();
  const eventsCount = await prisma.event.count();

  const recentPeople: PersonRow[] = await prisma.person.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: {
      id: true,
      firstName: true,
      lastName: true,
      gender: true,
      birthDate: true,
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Bienvenue sur GénéaloTree — Vue d&apos;ensemble de votre généalogie
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Personnes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{peopleCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Familles</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{familiesCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Événements</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{eventsCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Arbre</CardTitle>
            <TreePine className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Link
              href="/tree"
              className="text-sm text-primary hover:underline"
            >
              Voir l&apos;arbre →
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Derniers ajouts */}
      <Card>
        <CardHeader>
          <CardTitle>Dernières personnes ajoutées</CardTitle>
        </CardHeader>
        <CardContent>
          {recentPeople.length === 0 ? (
            <p className="text-muted-foreground">
              Aucune personne enregistrée.{" "}
              <Link href="/people" className="text-primary hover:underline">
                Ajouter la première →
              </Link>
            </p>
          ) : (
            <div className="space-y-2">
              {recentPeople.map((person: PersonRow) => (
                <Link
                  key={person.id}
                  href={`/people/${person.id}`}
                  className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent"
                >
                  <div>
                    <span className="font-medium">
                      {person.firstName} {person.lastName}
                    </span>
                    {person.birthDate && (
                      <span className="ml-2 text-sm text-muted-foreground">
                        ({person.birthDate.substring(0, 4)})
                      </span>
                    )}
                  </div>
                  <span className="text-lg" title={person.gender}>
                    {person.gender === "MALE"
                      ? "♂"
                      : person.gender === "FEMALE"
                        ? "♀"
                        : "?"}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}