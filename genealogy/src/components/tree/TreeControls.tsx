"use client";

import { useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Loader2,
  RotateCcw,
  ChevronLeft,
  SlidersHorizontal,
  MapPin,
  Briefcase,
  Camera,
  Minimize2,
} from "lucide-react";
import { useTreeStore } from "@/stores/tree-store";
import type { PersonSummary } from "@/types";

interface TreeControlsProps {
  isLoading: boolean;
  nodeCount: number;
}

export function TreeControls({ isLoading, nodeCount }: TreeControlsProps) {
  const {
    rootPersonId,
    ancestorDepth,
    setAncestorDepth,
    descendantDepth,
    setDescendantDepth,
    showPhotos,
    setShowPhotos,
    showProfessions,
    setShowProfessions,
    showPlaces,
    setShowPlaces,
    compactMode,
    setCompactMode,
    navigateTo,
    triggerRefresh,
    goBack,
    canGoBack,
  } = useTreeStore();

  const [people, setPeople] = useState<PersonSummary[]>([]);
  const [loadingPeople, setLoadingPeople] = useState(true);

  useEffect(() => {
    async function fetchPeople() {
      try {
        const response = await fetch(
          "/api/people?limit=100&sort=lastName&order=asc"
        );
        if (response.ok) {
          const json = await response.json();
          setPeople(json.data);
        }
      } catch {
        console.error("Erreur chargement des personnes");
      } finally {
        setLoadingPeople(false);
      }
    }
    fetchPeople();
  }, []);

  const currentPerson = people.find((p) => p.id === rootPersonId);

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex flex-wrap items-center gap-2 p-3 bg-card border rounded-lg shadow-sm">
        {/* Bouton retour */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9"
              disabled={!canGoBack() || isLoading}
              onClick={() => goBack()}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Retour</TooltipContent>
        </Tooltip>

        {/* Sélecteur de personne racine */}
        <div className="flex-1 min-w-[200px] max-w-[350px]">
          <Select
            value={rootPersonId ?? ""}
            onValueChange={(id) => navigateTo(id)}
            disabled={loadingPeople || isLoading}
          >
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Sélectionner une personne racine..." />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              {people.map((person) => (
                <SelectItem key={person.id} value={person.id}>
                  <span className="flex items-center gap-2">
                    <span
                      className={
                        person.gender === "MALE"
                          ? "text-blue-500"
                          : person.gender === "FEMALE"
                            ? "text-pink-500"
                            : "text-gray-400"
                      }
                    >
                      {person.gender === "MALE"
                        ? "♂"
                        : person.gender === "FEMALE"
                          ? "♀"
                          : "?"}
                    </span>
                    <span>
                      {person.firstName} {person.lastName}
                    </span>
                    {person.birthDate && (
                      <span className="text-muted-foreground text-xs">
                        ({person.birthDate.substring(0, 4)})
                      </span>
                    )}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Sélecteurs de profondeur */}
        <div className="flex items-center gap-1.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1">
                <span className="text-xs text-muted-foreground">↑</span>
                <Select
                  value={ancestorDepth.toString()}
                  onValueChange={(v) => {
                    setAncestorDepth(parseInt(v));
                    triggerRefresh();
                  }}
                  disabled={isLoading}
                >
                  <SelectTrigger className="h-8 w-14 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <SelectItem key={n} value={n.toString()}>
                        {n}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </TooltipTrigger>
            <TooltipContent>Générations d&apos;ancêtres</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1">
                <span className="text-xs text-muted-foreground">↓</span>
                <Select
                  value={descendantDepth.toString()}
                  onValueChange={(v) => {
                    setDescendantDepth(parseInt(v));
                    triggerRefresh();
                  }}
                  disabled={isLoading}
                >
                  <SelectTrigger className="h-8 w-14 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <SelectItem key={n} value={n.toString()}>
                        {n}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </TooltipTrigger>
            <TooltipContent>Générations de descendants</TooltipContent>
          </Tooltip>
        </div>

        {/* Bouton options d'affichage */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-9 gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline text-xs">Affichage</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64" align="end">
            <div className="space-y-4">
              <h4 className="text-sm font-semibold">Options d&apos;affichage</h4>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="show-photos"
                    className="flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5 text-muted-foreground" />
                    Photos
                  </Label>
                  <Switch
                    id="show-photos"
                    checked={showPhotos}
                    onCheckedChange={setShowPhotos}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="show-professions"
                    className="flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
                    Professions
                  </Label>
                  <Switch
                    id="show-professions"
                    checked={showProfessions}
                    onCheckedChange={setShowProfessions}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="show-places"
                    className="flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                    Lieux
                  </Label>
                  <Switch
                    id="show-places"
                    checked={showPlaces}
                    onCheckedChange={setShowPlaces}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="compact-mode"
                    className="flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <Minimize2 className="h-3.5 w-3.5 text-muted-foreground" />
                    Mode compact
                  </Label>
                  <Switch
                    id="compact-mode"
                    checked={compactMode}
                    onCheckedChange={setCompactMode}
                  />
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Bouton rafraîchir */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9"
              disabled={isLoading}
              onClick={triggerRefresh}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RotateCcw className="h-4 w-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>Recharger l&apos;arbre</TooltipContent>
        </Tooltip>

        {/* Info */}
        <Badge variant="secondary" className="text-xs font-normal hidden sm:flex">
          {nodeCount} nœuds
        </Badge>
      </div>
    </TooltipProvider>
  );
}