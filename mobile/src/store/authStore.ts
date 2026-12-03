import * as SecureStore from "expo-secure-store";
import { create } from "zustand";

import { UserRole } from "@/types";

const ACCESS_TOKEN_KEY = "pg_finder_access_token";
const REFRESH_TOKEN_KEY = "pg_finder_refresh_token";
const ROLE_KEY = "pg_finder_role";
const USER_ID_KEY = "pg_finder_user_id";
const EMAIL_KEY = "pg_finder_email";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  role: UserRole | null;
  userId: string | null;
  email: string | null;
  isHydrated: boolean;
  setSession: (payload: {
    accessToken: string;
    refreshToken: string;
    role: UserRole;
    userId: string;
    email: string;
  }) => Promise<void>;
  clearSession: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken: null,
  role: null,
  userId: null,
  email: null,
  isHydrated: false,

  setSession: async ({ accessToken, refreshToken, role, userId, email }) => {
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
      SecureStore.setItemAsync(ROLE_KEY, role),
      SecureStore.setItemAsync(USER_ID_KEY, userId),
      SecureStore.setItemAsync(EMAIL_KEY, email),
    ]);
    set({ accessToken, refreshToken, role, userId, email, isHydrated: true });
  },

  clearSession: async () => {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
      SecureStore.deleteItemAsync(ROLE_KEY),
      SecureStore.deleteItemAsync(USER_ID_KEY),
      SecureStore.deleteItemAsync(EMAIL_KEY),
    ]);
    set({
      accessToken: null,
      refreshToken: null,
      role: null,
      userId: null,
      email: null,
      isHydrated: true,
    });
  },

  hydrate: async () => {
    try {
      const [accessToken, refreshToken, role, userId, email] = await Promise.all([
        SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
        SecureStore.getItemAsync(ROLE_KEY),
        SecureStore.getItemAsync(USER_ID_KEY),
        SecureStore.getItemAsync(EMAIL_KEY),
      ]);
      set({
        accessToken,
        refreshToken,
        role: (role as UserRole | null) ?? null,
        userId,
        email,
        isHydrated: true,
      });
    } catch {
      set({ isHydrated: true });
    }
  },
}));
