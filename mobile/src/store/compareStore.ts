import { create } from "zustand";
import { PGListing } from "@/types";

interface CompareState {
  selected: PGListing[];
  togglePG: (pg: PGListing) => void;
  clear: () => void;
  isSelected: (pgId: string) => boolean;
}

export const useCompareStore = create<CompareState>((set, get) => ({
  selected: [],
  togglePG: (pg) => {
    const current = get().selected;
    const exists = current.some((p) => p.id === pg.id);
    if (exists) {
      set({ selected: current.filter((p) => p.id !== pg.id) });
    } else if (current.length < 4) {
      set({ selected: [...current, pg] });
    }
  },
  clear: () => set({ selected: [] }),
  isSelected: (pgId) => get().selected.some((p) => p.id === pgId),
}));
