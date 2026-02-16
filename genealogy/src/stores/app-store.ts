import { create } from "zustand";
import type { PersonSummary } from "@/types";

interface AppState {
  // Personne sélectionnée (panneau latéral arbre)
  selectedPersonId: string | null;
  setSelectedPersonId: (id: string | null) => void;

  // Personne racine de l'arbre
  rootPersonId: string | null;
  setRootPersonId: (id: string | null) => void;

  // Sidebar ouvert/fermé (desktop)
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;

  // Panneau détails ouvert/fermé
  detailsPanelOpen: boolean;
  setDetailsPanelOpen: (open: boolean) => void;

  // Recherche globale
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Cache léger des personnes pour autocomplétion
  peopleCache: PersonSummary[];
  setPeopleCache: (people: PersonSummary[]) => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedPersonId: null,
  setSelectedPersonId: (id) =>
    set({ selectedPersonId: id, detailsPanelOpen: id !== null }),

  rootPersonId: null,
  setRootPersonId: (id) => set({ rootPersonId: id }),

  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  detailsPanelOpen: false,
  setDetailsPanelOpen: (open) => set({ detailsPanelOpen: open }),

  searchQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),

  peopleCache: [],
  setPeopleCache: (people) => set({ peopleCache: people }),
}));