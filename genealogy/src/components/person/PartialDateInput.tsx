"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface PartialDateInputProps {
  value: string | null | undefined;
  onChange: (value: string | null) => void;
  label?: string;
  id?: string;
  placeholder?: string;
  className?: string;
}

type Precision = "year" | "month" | "day";

const MONTHS = [
  { value: "01", label: "Janvier" },
  { value: "02", label: "Février" },
  { value: "03", label: "Mars" },
  { value: "04", label: "Avril" },
  { value: "05", label: "Mai" },
  { value: "06", label: "Juin" },
  { value: "07", label: "Juillet" },
  { value: "08", label: "Août" },
  { value: "09", label: "Septembre" },
  { value: "10", label: "Octobre" },
  { value: "11", label: "Novembre" },
  { value: "12", label: "Décembre" },
];

function parseDateParts(value: string | null | undefined) {
  if (!value) return { year: "", month: "", day: "", precision: "year" as Precision };

  const parts = value.split("-");

  if (parts.length === 3) {
    return { year: parts[0], month: parts[1], day: parts[2], precision: "day" as Precision };
  }
  if (parts.length === 2) {
    return { year: parts[0], month: parts[1], day: "", precision: "month" as Precision };
  }
  return { year: parts[0] || "", month: "", day: "", precision: "year" as Precision };
}

function buildDateString(year: string, month: string, day: string, precision: Precision): string | null {
  if (!year) return null;

  const y = year.padStart(4, "0");

  if (precision === "year") return y;
  if (precision === "month" && month) return `${y}-${month}`;
  if (precision === "day" && month && day) return `${y}-${month}-${day.padStart(2, "0")}`;

  // Fallback
  if (month) return `${y}-${month}`;
  return y;
}

function getDaysInMonth(year: string, month: string): number {
  if (!year || !month) return 31;
  return new Date(parseInt(year), parseInt(month), 0).getDate();
}

export function PartialDateInput({
  value,
  onChange,
  label,
  id,
  className,
}: PartialDateInputProps) {
  const parsed = parseDateParts(value);

  const [year, setYear] = useState(parsed.year);
  const [month, setMonth] = useState(parsed.month);
  const [day, setDay] = useState(parsed.day);
  const [precision, setPrecision] = useState<Precision>(parsed.precision);

  // Synchroniser quand la prop value change de l'extérieur
  useEffect(() => {
    const p = parseDateParts(value);
    setYear(p.year);
    setMonth(p.month);
    setDay(p.day);
    setPrecision(p.precision);
  }, [value]);

  const emitChange = (y: string, m: string, d: string, p: Precision) => {
    const result = buildDateString(y, m, d, p);
    onChange(result);
  };

  const handleYearChange = (val: string) => {
    // N'accepter que des chiffres, max 4
    const cleaned = val.replace(/\D/g, "").substring(0, 4);
    setYear(cleaned);
    emitChange(cleaned, month, day, precision);
  };

  const handleMonthChange = (val: string) => {
    setMonth(val);
    // Si le jour dépasse le max du mois, le corriger
    const maxDays = getDaysInMonth(year, val);
    const newDay = day && parseInt(day) > maxDays ? maxDays.toString().padStart(2, "0") : day;
    setDay(newDay);
    emitChange(year, val, newDay, precision);
  };

  const handleDayChange = (val: string) => {
    const cleaned = val.replace(/\D/g, "").substring(0, 2);
    const maxDays = getDaysInMonth(year, month);
    const clamped = cleaned && parseInt(cleaned) > maxDays ? maxDays.toString() : cleaned;
    setDay(clamped);
    emitChange(year, month, clamped, precision);
  };

  const handlePrecisionChange = (newPrecision: Precision) => {
    setPrecision(newPrecision);
    if (newPrecision === "year") {
      setMonth("");
      setDay("");
      emitChange(year, "", "", newPrecision);
    } else if (newPrecision === "month") {
      setDay("");
      emitChange(year, month, "", newPrecision);
    } else {
      emitChange(year, month, day, newPrecision);
    }
  };

  const handleClear = () => {
    setYear("");
    setMonth("");
    setDay("");
    setPrecision("year");
    onChange(null);
  };

  const maxDays = getDaysInMonth(year, month);

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
      )}

      {/* Sélecteur de précision */}
      <div className="flex items-center gap-1 mb-1.5">
        <Calendar className="h-3.5 w-3.5 text-muted-foreground mr-1" />
        {(["year", "month", "day"] as Precision[]).map((p) => (
          <Button
            key={p}
            type="button"
            variant={precision === p ? "default" : "outline"}
            size="sm"
            className="h-6 text-[11px] px-2"
            onClick={() => handlePrecisionChange(p)}
          >
            {p === "year" ? "Année" : p === "month" ? "Mois" : "Jour"}
          </Button>
        ))}

        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 ml-auto"
            onClick={handleClear}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {/* Champs de saisie */}
      <div className="flex items-center gap-2">
        {/* Année — toujours visible */}
        <div className="w-20">
          <Input
            id={id}
            type="text"
            inputMode="numeric"
            placeholder="AAAA"
            value={year}
            onChange={(e) => handleYearChange(e.target.value)}
            className="text-center h-9"
            maxLength={4}
          />
        </div>

        {/* Mois — visible si precision >= month */}
        {(precision === "month" || precision === "day") && (
          <>
            <span className="text-muted-foreground">-</span>
            <div className="flex-1 min-w-[120px]">
              <Select value={month} onValueChange={handleMonthChange}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Mois" />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {/* Jour — visible si precision === day */}
        {precision === "day" && (
          <>
            <span className="text-muted-foreground">-</span>
            <div className="w-16">
              <Input
                type="text"
                inputMode="numeric"
                placeholder="JJ"
                value={day}
                onChange={(e) => handleDayChange(e.target.value)}
                className="text-center h-9"
                maxLength={2}
                max={maxDays}
              />
            </div>
          </>
        )}
      </div>

      {/* Aperçu formaté */}
      {value && (
        <p className="text-xs text-muted-foreground">
          Date enregistrée : <code className="bg-secondary px-1 rounded">{value}</code>
        </p>
      )}
    </div>
  );
}