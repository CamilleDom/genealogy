"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface FamilyNodeData {
  familyId: string;
  marriageDate: string | null;
  unionType: string;
  [key: string]: unknown;
}

function FamilyNodeComponent({ data }: NodeProps) {
  const { marriageDate, unionType } = data as unknown as FamilyNodeData;

  const formatYear = (date: string | null) => {
    if (!date) return null;
    return date.substring(0, 4);
  };

  const year = formatYear(marriageDate);
  const icon = unionType === "MARRIAGE" ? "💍" : unionType === "PARTNERSHIP" ? "💑" : "♡";

  return (
    <>
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-amber-500 !w-1.5 !h-1.5 !border-0"
      />

      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="w-6 h-6 rotate-45 bg-amber-400 border-2 border-amber-500 shadow-sm hover:shadow-md hover:scale-110 transition-all cursor-pointer flex items-center justify-center">
              <span className="text-[8px] -rotate-45">{icon}</span>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-xs">
              {unionType === "MARRIAGE"
                ? "Mariage"
                : unionType === "PARTNERSHIP"
                  ? "Union"
                  : "Relation"}
              {year && ` (${year})`}
            </p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-amber-500 !w-1.5 !h-1.5 !border-0"
      />
    </>
  );
}

export const FamilyNode = memo(FamilyNodeComponent);