"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  Pencil,
  Trash2,
  MoreHorizontal,
  MapPin,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Loader2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import type { PersonSummary, PaginationInfo } from "@/types";
import { cn } from "@/lib/utils";

interface PersonTableProps {
  people: PersonSummary[];
  pagination: PaginationInfo;
  isLoading: boolean;
  error: string | null;
  onPageChange: (page: number) => void;
  onDelete: (id: string) => Promise<boolean>;
}

export function PersonTable({
  people,
  pagination,
  isLoading,
  error,
  onPageChange,
  onDelete,
}: PersonTableProps) {
  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<PersonSummary | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const genderBorder = (gender: string) => {
    switch (gender) {
      case "MALE": return "border-l-blue-500";
      case "FEMALE": return "border-l-pink-500";
      default: return "border-l-gray-300";
    }
  };

  const formatYear = (date: string | null) => {
    if (!date) return null;
    return date.substring(0, 4);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    const success = await onDelete(deleteTarget.id);

    if (success) {
      toast.success(
        `${deleteTarget.firstName} ${deleteTarget.lastName} a été supprimé(e)`
      );
    } else {
      toast.error("Erreur lors de la suppression");
    }

    setIsDeleting(false);
    setDeleteTarget(null);
  };

  // État de chargement
  if (isLoading) {
    return (
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[250px]">Nom</TableHead>
              <TableHead className="hidden sm:table-cell">Naissance</TableHead>
              <TableHead className="hidden md:table-cell">Décès</TableHead>
              <TableHead className="hidden lg:table-cell">Profession</TableHead>
              <TableHead className="w-[60px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-5 w-5 rounded-full" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  <Skeleton className="h-4 w-20" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-8 w-8" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  // État d'erreur
  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-8 text-center">
        <AlertTriangle className="h-10 w-10 text-destructive mx-auto mb-3" />
        <p className="text-destructive font-medium">Erreur de chargement</p>
        <p className="text-sm text-muted-foreground mt-1">{error}</p>
      </div>
    );
  }

  // État vide
  if (people.length === 0) {
    return (
      <div className="rounded-lg border bg-card p-12 text-center">
        <Users className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
        <h3 className="text-lg font-medium mb-1">Aucune personne trouvée</h3>
        <p className="text-sm text-muted-foreground">
          Modifiez vos filtres ou ajoutez une nouvelle personne.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Table */}
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[280px]">Personne</TableHead>
              <TableHead className="hidden sm:table-cell">Naissance</TableHead>
              <TableHead className="hidden md:table-cell">Décès</TableHead>
              <TableHead className="hidden lg:table-cell">Profession</TableHead>
              <TableHead className="w-[60px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {people.map((person) => (
              <TableRow
                key={person.id}
                className={cn(
                  "cursor-pointer border-l-4 transition-colors hover:bg-accent/50",
                  genderBorder(person.gender)
                )}
                onClick={() => router.push(`/people/${person.id}`)}
              >
                {/* Nom */}
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "text-lg flex-shrink-0",
                        genderColor(person.gender)
                      )}
                    >
                      {genderSymbol(person.gender)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium truncate">
                          {person.firstName}{" "}
                          <span className="font-semibold">
                            {person.lastName}
                          </span>
                        </span>
                        {person.birthName &&
                          person.birthName !== person.lastName && (
                            <span className="text-xs text-muted-foreground">
                              née {person.birthName}
                            </span>
                          )}
                      </div>
                      {/* Infos compactes mobile */}
                      <div className="sm:hidden text-xs text-muted-foreground mt-0.5">
                        {person.birthDate && (
                          <span>
                            {formatYear(person.birthDate)}
                            {person.deathDate
                              ? ` – ${formatYear(person.deathDate)}`
                              : ""}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </TableCell>

                {/* Naissance */}
                <TableCell className="hidden sm:table-cell">
                  {person.birthDate ? (
                    <div>
                      <div className="text-sm">{person.birthDate}</div>
                      {person.birthPlace && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                          <MapPin className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate max-w-[180px]">
                            {person.birthPlace}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </TableCell>

                {/* Décès */}
                <TableCell className="hidden md:table-cell">
                  {person.deathDate ? (
                    <div>
                      <div className="text-sm">{person.deathDate}</div>
                      {person.deathPlace && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                          <MapPin className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate max-w-[180px]">
                            {person.deathPlace}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : person.birthDate ? (
                    <Badge
                      variant="outline"
                      className="text-[10px] text-green-600 border-green-200 dark:border-green-800"
                    >
                      En vie
                    </Badge>
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </TableCell>

                {/* Profession */}
                <TableCell className="hidden lg:table-cell">
                  {person.profession ? (
                    <span className="text-sm">{person.profession}</span>
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </TableCell>

                {/* Actions */}
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Actions</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/people/${person.id}`}>
                          <Eye className="h-4 w-4 mr-2" />
                          Voir la fiche
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/people/${person.id}?edit=true`}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Modifier
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(person);
                        }}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <p className="text-sm text-muted-foreground">
            Page {pagination.page} sur {pagination.totalPages} •{" "}
            {pagination.total} résultat{pagination.total > 1 ? "s" : ""}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => onPageChange(pagination.page - 1)}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Précédent
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange(pagination.page + 1)}
            >
              Suivant
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* Dialog de confirmation suppression */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={() => setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer{" "}
              <strong>
                {deleteTarget?.firstName} {deleteTarget?.lastName}
              </strong>{" "}
              ? Cette action est irréversible. Les liens familiaux seront
              également supprimés.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Suppression...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}