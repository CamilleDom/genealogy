"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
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

interface PersonCreateDialogProps {
  onCreated?: () => void;
  /** Variante du bouton déclencheur */
  triggerVariant?: "default" | "outline" | "ghost";
  /** Texte personnalisé du bouton */
  triggerText?: string;
}

export function PersonCreateDialog({
  onCreated,
  triggerVariant = "default",
  triggerText = "Ajouter une personne",
}: PersonCreateDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleSuccess = (person: PersonSummary) => {
    setOpen(false);
    onCreated?.();
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={triggerVariant}>
          <Plus className="h-4 w-4 mr-2" />
          {triggerText}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[650px] p-0 gap-0 max-h-[95vh]">
        <DialogHeader className="px-6 pt-6 pb-2">
          <DialogTitle className="text-xl">Nouvelle personne</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Remplissez les informations connues. Seuls le prénom et le nom sont
            obligatoires.
          </p>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(95vh-100px)]">
          <div className="px-6 pb-6">
            <PersonForm
              mode="create"
              onSuccess={handleSuccess}
              onCancel={() => setOpen(false)}
            />
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}