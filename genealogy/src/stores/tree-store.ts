import { create } from "zustand";

interface TreeState {
  // Personne racine
  rootPersonId: string | null;
  setRootPersonId: (id: string | null) => void;

  // Personne sélectionnée (panneau latéral)
  selectedPersonId: string | null;
  setSelectedPersonId: (id: string | null) => void;

  // Panneau latéral ouvert/fermé
  sidePanelOpen: boolean;
  setSidePanelOpen: (open: boolean) => void;

  // Nombre de générations
  ancestorDepth: number;
  setAncestorDepth: (depth: number) => void;
  descendantDepth: number;
  setDescendantDepth: (depth: number) => void;

  // Options d'affichage
  showPhotos: boolean;
  setShowPhotos: (show: boolean) => void;
  showProfessions: boolean;
  setShowProfessions: (show: boolean) => void;
  showPlaces: boolean;
  setShowPlaces: (show: boolean) => void;
  compactMode: boolean;
  setCompactMode: (compact: boolean) => void;

  // Compteur de rechargemnt (pour forcer le refetch)
  refreshCounter: number;
  triggerRefresh: () => void;

  // Historique de navigation
  navigationHistory: string[];
  pushHistory: (id: string) => void;
  goBack: () => string | null;
  canGoBack: () => boolean;

  // Sélection de personne + ouverture panneau
  selectPerson: (id: string) => void;
  deselectPerson: () => void;

  // Navigation (recentrer + charger)
  navigateTo: (id: string) => void;
}

export const useTreeStore = create<TreeState>((set, get) => ({
  // Personne racine
  rootPersonId: null,
  setRootPersonId: (id) => set({ rootPersonId: id }),

  // Personne sélectionnée
  selectedPersonId: null,
  setSelectedPersonId: (id) => set({ selectedPersonId: id }),

  // Panneau latéral
  sidePanelOpen: false,
  setSidePanelOpen: (open) => set({ sidePanelOpen: open }),

  // Générations
  ancestorDepth: 3,
  setAncestorDepth: (depth) => set({ ancestorDepth: depth }),
  descendantDepth: 3,
  setDescendantDepth: (depth) => set({ descendantDepth: depth }),

  // Options d'affichage
  showPhotos: true,
  setShowPhotos: (show) => set({ showPhotos: show }),
  showProfessions: true,
  setShowProfessions: (show) => set({ showProfessions: show }),
  showPlaces: true,
  setShowPlaces: (show) => set({ showPlaces: show }),
  compactMode: false,
  setCompactMode: (compact) => set({ compactMode: compact }),

  // Refresh
  refreshCounter: 0,
  triggerRefresh: () =>
    set((state) => ({ refreshCounter: state.refreshCounter + 1 })),

  // Historique
  navigationHistory: [],
  pushHistory: (id) =>
    set((state) => ({
      navigationHistory: [...state.navigationHistory.slice(-19), id],
    })),
  goBack: () => {
    const { navigationHistory } = get();
    if (navigationHistory.length < 2) return null;

    const newHistory = [...navigationHistory];
    newHistory.pop(); // Retirer la position actuelle
    const previousId = newHistory[newHistory.length - 1];

    set({
      navigationHistory: newHistory,
      rootPersonId: previousId,
      refreshCounter: get().refreshCounter + 1,
    });

    return previousId;
  },
  canGoBack: () => get().navigationHistory.length >= 2,

  // Actions combinées
  selectPerson: (id) =>
    set({
      selectedPersonId: id,
      sidePanelOpen: true,
    }),

  deselectPerson: () =>
    set({
      selectedPersonId: null,
      sidePanelOpen: false,
    }),

  navigateTo: (id) => {
    const { navigationHistory } = get();
    set({
      rootPersonId: id,
      navigationHistory: [...navigationHistory.slice(-19), id],
      refreshCounter: get().refreshCounter + 1,
    });
  },
}));