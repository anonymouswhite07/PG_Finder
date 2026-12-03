import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

const THEME_KEY = "pg_finder_theme";

interface ThemeState {
  isDark: boolean;
  toggleTheme: () => void;
  setDark: (val: boolean) => void;
  hydrateTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  isDark: false,
  toggleTheme: () => {
    const next = !get().isDark;
    set({ isDark: next });
    AsyncStorage.setItem(THEME_KEY, next ? "dark" : "light").catch(() => {});
  },
  setDark: (val: boolean) => {
    set({ isDark: val });
    AsyncStorage.setItem(THEME_KEY, val ? "dark" : "light").catch(() => {});
  },
  hydrateTheme: async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_KEY);
      if (saved === "dark") set({ isDark: true });
    } catch {
      // ignore
    }
  },
}));
