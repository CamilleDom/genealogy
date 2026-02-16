"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PersonForm } from "./PersonForm";
import type { PersonSummary } from "@/types";

interface PersonEditDialogProps {
  person: PersonSummary;
  onUpdated?: () => void;
  /** Variante du bouton déclencheur */
  triggerVariant?: "default" | "outline" | "ghost";
}

export function PersonEditDialog({
  person,
  onUpdated,
  triggerVariant = "outline",
}: PersonEditDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleSuccess = () => {
    setOpen(false);
    onUpdated?.();
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={triggerVariant} size="sm">
          <Pencil className="h-4 w-4 mr-2" />
          Modifier
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[650px] p-0 gap-0 max-h-[95vh]">
        <DialogHeader className="px-6 pt-6 pb-2">
          <DialogTitle className="text-xl">
            Modifier {person.firstName} {person.lastName}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Modifiez les informations de cette personne.
          </p>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(95vh-100px)]">
          <div className="px-6 pb-6">
            <PersonForm
              mode="edit"
              initialData={person}
              onSuccess={handleSuccess}
              onCancel={() => setOpen(false)}
            />
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}