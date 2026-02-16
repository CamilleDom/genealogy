"use client";

import { useRouter } from "next/navigation";
import { Search, Moon, Sun, TreePine } from "lucide-react";
import { useTheme } from "next-themes";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/app-store";
import { MobileNav } from "./mobile-nav";
import { useEffect, useState } from "react";

export function Header() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { searchQuery, setSearchQuery } = useAppStore();
  const [mounted, setMounted] = useState(false);

  // Éviter le flash d'hydratation pour l'icône du thème
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/people?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b bg-card px-4 md:px-6">
      {/* Mobile : hamburger + logo */}
      <div className="flex items-center gap-2 md:hidden">
        <MobileNav />
        <TreePine className="h-5 w-5 text-primary" />
        <span className="font-semibold text-sm">GénéaloTree</span>
      </div>

      {/* Barre de recherche */}
      <form onSubmit={handleSearch} className="hidden sm:block relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Rechercher une personne..."
          className="pl-10 bg-secondary/50 border-transparent focus:border-border focus:bg-background transition-colors"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </form>

      {/* Actions */}
      <div className="flex items-center gap-1">
        {/* Recherche mobile */}
        <form onSubmit={handleSearch} className="sm:hidden relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Rechercher..."
            className="pl-10 w-40 bg-secondary/50 border-transparent"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        {/* Toggle thème */}
        {mounted && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="h-9 w-9"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
            <span className="sr-only">
              {theme === "dark" ? "Mode clair" : "Mode sombre"}
            </span>
          </Button>
        )}
      </div>
    </header>
  );
}