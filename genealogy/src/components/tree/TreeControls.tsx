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
import { Loader2, RotateCcw } from "lucide-react";
import type { PersonSummary } from "@/types";

interface TreeControlsProps {
  rootId: string | null;
  onRootChange: (id: string) => void;
  onReset: () => void;
  isLoading: boolean;
}

export function TreeControls({
  rootId,
  onRootChange,
  onReset,
  isLoading,
}: TreeControlsProps) {
  const [people, setPeople] = useState<PersonSummary[]>([]);
  const [loadingPeople, setLoadingPeople] = useState(true);

  useEffect(() => {
    async function fetchPeople() {
      try {
        const response = await fetch("/api/people?limit=100&sort=lastName&order=asc");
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

  return (
    <div className="flex flex-wrap items-end gap-3 p-4 bg-card border rounded-lg shadow-sm">
      <div className="space-y-1.5 flex-1 min-w-[200px]">
        <Label className="text-xs font-medium text-muted-foreground">
          Personne racine
        </Label>
        <Select
          value={rootId ?? ""}
          onValueChange={onRootChange}
          disabled={loadingPeople}
        >
          <SelectTrigger className="h-9">
            <SelectValue placeholder="Sélectionner une personne..." />
          </SelectTrigger>
          <SelectContent>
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
                  {person.firstName} {person.lastName}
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

      <Button
        variant="outline"
        size="sm"
        onClick={onReset}
        disabled={isLoading}
        className="h-9"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <RotateCcw className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}