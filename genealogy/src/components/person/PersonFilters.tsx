"use client";

import { Search, X, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface PersonFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  gender: string;
  onGenderChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  sort: string;
  onSortChange: (value: string) => void;
  order: string;
  onOrderChange: (value: string) => void;
  total: number;
}

export function PersonFilters({
  search,
  onSearchChange,
  gender,
  onGenderChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  order,
  onOrderChange,
  total,
}: PersonFiltersProps) {
  const hasFilters =
    search !== "" || gender !== "all" || status !== "all";

  const clearFilters = () => {
    onSearchChange("");
    onGenderChange("all");
    onStatusChange("all");
  };

  return (
    <div className="space-y-3">
      {/* Ligne 1 : Recherche + compteur */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Rechercher par nom, prénom, lieu..."
            className="pl-10"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {search && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
              onClick={() => onSearchChange("")}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground flex-shrink-0">
          <Badge variant="secondary" className="font-normal">
            {total} personne{total > 1 ? "s" : ""}
          </Badge>
        </div>
      </div>

      {/* Ligne 2 : Filtres */}
      <div className="flex flex-wrap gap-2 items-center">
        <SlidersHorizontal className="h-4 w-4 text-muted-foreground hidden sm:block" />

        <Select value={gender} onValueChange={onGenderChange}>
          <SelectTrigger className="w-[130px] h-9 text-sm">
            <SelectValue placeholder="Genre" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous genres</SelectItem>
            <SelectItem value="MALE">♂ Hommes</SelectItem>
            <SelectItem value="FEMALE">♀ Femmes</SelectItem>
            <SelectItem value="UNKNOWN">? Inconnu</SelectItem>
          </SelectContent>
        </Select>

        <Select value={status} onValueChange={onStatusChange}>
          <SelectTrigger className="w-[130px] h-9 text-sm">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="living">En vie</SelectItem>
            <SelectItem value="deceased">Décédé(e)s</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sort} onValueChange={onSortChange}>
          <SelectTrigger className="w-[150px] h-9 text-sm">
            <SelectValue placeholder="Trier par" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="lastName">Nom</SelectItem>
            <SelectItem value="firstName">Prénom</SelectItem>
            <SelectItem value="birthDate">Date de naissance</SelectItem>
            <SelectItem value="createdAt">Date d&apos;ajout</SelectItem>
          </SelectContent>
        </Select>

        <Select value={order} onValueChange={onOrderChange}>
          <SelectTrigger className="w-[130px] h-9 text-sm">
            <SelectValue placeholder="Ordre" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="asc">↑ Croissant</SelectItem>
            <SelectItem value="desc">↓ Décroissant</SelectItem>
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-9 text-xs text-muted-foreground"
          >
            <X className="h-3.5 w-3.5 mr-1" />
            Réinitialiser
          </Button>
        )}
      </div>
    </div>
  );
}