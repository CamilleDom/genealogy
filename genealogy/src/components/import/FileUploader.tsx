"use client";

import { useCallback, useState } from "react";
import { Upload, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FileUploaderProps {
  onFileLoaded: (content: string, fileName: string) => void;
}

export function FileUploader({ onFileLoaded }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.name.match(/\.(csv|tsv|txt)$/i)) {
        alert("Format non supporté. Utilisez un fichier CSV, TSV ou TXT.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setFileName(file.name);
        onFileLoaded(content, file.name);
      };
      reader.readAsText(file, "UTF-8");
    },
    [onFileLoaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleClear = () => {
    setFileName(null);
  };

  if (fileName) {
    return (
      <div className="flex items-center gap-3 p-4 border rounded-lg bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800">
        <FileText className="h-8 w-8 text-green-600" />
        <div className="flex-1">
          <p className="text-sm font-medium">{fileName}</p>
          <p className="text-xs text-muted-foreground">Fichier chargé avec succès</p>
        </div>
        <Button variant="ghost" size="icon" onClick={handleClear} className="h-8 w-8">
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={cn(
        "border-2 border-dashed rounded-lg p-12 text-center transition-colors cursor-pointer",
        isDragging
          ? "border-primary bg-primary/5"
          : "border-muted-foreground/25 hover:border-primary/50"
      )}
      onClick={() => document.getElementById("csv-input")?.click()}
    >
      <Upload className="h-10 w-10 text-muted-foreground/50 mx-auto mb-4" />
      <p className="text-sm font-medium mb-1">
        Glissez un fichier CSV ici ou cliquez pour parcourir
      </p>
      <p className="text-xs text-muted-foreground">
        Formats acceptés : CSV, TSV, TXT (séparateur virgule, point-virgule ou tabulation)
      </p>
      <input
        id="csv-input"
        type="file"
        accept=".csv,.tsv,.txt"
        className="hidden"
        onChange={handleInputChange}
      />
    </div>
  );
}