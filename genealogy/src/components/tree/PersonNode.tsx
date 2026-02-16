"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PersonSummary } from "@/types";

interface PersonNodeData {
  person: PersonSummary;
  generation: number;
  isRoot: boolean;
  [key: string]: unknown;
}

function PersonNodeComponent({ data, selected }: NodeProps) {
  const { person, isRoot } = data as unknown as PersonNodeData;

  const genderBorder = () => {
    switch (person.gender) {
      case "MALE": return "border-l-blue-500";
      case "FEMALE": return "border-l-pink-500";
      default: return "border-l-gray-400";
    }
  };

  const genderBg = () => {
    switch (person.gender) {
      case "MALE": return "bg-blue-50 dark:bg-blue-950/40";
      case "FEMALE": return "bg-pink-50 dark:bg-pink-950/40";
      default: return "bg-gray-50 dark:bg-gray-900/40";
    }
  };

  const formatYear = (date: string | null) => {
    if (!date) return "?";
    return date.substring(0, 4);
  };

  const dateRange = () => {
    const birth = formatYear(person.birthDate);
    const death = person.deathDate ? formatYear(person.deathDate) : "";
    if (death) return `${birth} – ${death}`;
    if (birth !== "?") return `${birth} –`;
    return "";
  };

  const initials = () => {
    return (
      (person.firstName?.[0] ?? "") + (person.lastName?.[0] ?? "")
    ).toUpperCase();
  };

  const genderAvatarBg = () => {
    switch (person.gender) {
      case "MALE": return "bg-blue-200 text-blue-700 dark:bg-blue-800 dark:text-blue-200";
      case "FEMALE": return "bg-pink-200 text-pink-700 dark:bg-pink-800 dark:text-pink-200";
      default: return "bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300";
    }
  };

  return (
    <>
      {/* Handles pour les connexions */}
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-gray-400 !w-2 !h-2 !border-0"
      />

      <div
        className={cn(
          "rounded-lg border-l-4 border bg-card shadow-sm transition-all cursor-pointer w-[220px]",
          genderBorder(),
          selected && "ring-2 ring-primary shadow-md",
          isRoot && "ring-2 ring-amber-400 shadow-lg",
          "hover:shadow-md"
        )}
      >
        <div className={cn("flex items-start gap-2.5 p-2.5 rounded-r-lg", genderBg())}>
          {/* Avatar / Photo */}
          <div className="flex-shrink-0">
            {person.photoUrl ? (
              <img
                src={person.photoUrl}
                alt={`${person.firstName} ${person.lastName}`}
                className="w-12 h-12 rounded-md object-cover"
              />
            ) : (
              <div
                className={cn(
                  "w-12 h-12 rounded-md flex items-center justify-center text-sm font-bold",
                  genderAvatarBg()
                )}
              >
                {initials()}
              </div>
            )}
          </div>

          {/* Infos */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold leading-tight truncate">
              {person.firstName}
            </p>
            <p className="text-sm font-bold leading-tight truncate">
              {person.lastName}
            </p>

            {dateRange() && (
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {dateRange()}
              </p>
            )}

            {person.profession && (
              <p className="text-[10px] text-muted-foreground truncate mt-0.5 italic">
                {person.profession}
              </p>
            )}

            {person.birthPlace && (
              <p className="text-[10px] text-muted-foreground truncate mt-0.5 flex items-center gap-0.5">
                <MapPin className="h-2.5 w-2.5 flex-shrink-0" />
                {person.birthPlace}
              </p>
            )}
          </div>
        </div>

        {/* Badge racine */}
        {isRoot && (
          <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-amber-400 text-amber-900 text-[9px] font-bold px-2 py-0.5 rounded-full">
            RACINE
          </div>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-gray-400 !w-2 !h-2 !border-0"
      />
    </>
  );
}

export const PersonNode = memo(PersonNodeComponent);