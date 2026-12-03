import { api } from "@/services/api";
import { AuthTokenResponse, UserProfile, UserRole } from "@/types";

export const authService = {
  async login(payload: { email: string; password: string; role: UserRole }): Promise<AuthTokenResponse> {
    const { data } = await api.post<AuthTokenResponse>("/auth/login", payload);
    return data;
  },

  async registerUser(payload: Record<string, unknown>): Promise<AuthTokenResponse> {
    const { data } = await api.post<AuthTokenResponse>("/auth/register", {
      ...payload,
      role: "user",
    });
    return data;
  },

  async registerOwner(payload: Record<string, unknown>): Promise<AuthTokenResponse> {
    const { data } = await api.post<AuthTokenResponse>("/auth/register", {
      ...payload,
      role: "owner",
    });
    return data;
  },

  async logout(refreshToken: string | null): Promise<void> {
    await api.post("/auth/logout", refreshToken ? { refresh_token: refreshToken } : undefined);
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const { data } = await api.post("/auth/forgot-password", { email });
    return data;
  },

  async resetPassword(token: string, new_password: string): Promise<{ message: string }> {
    const { data } = await api.post("/auth/reset-password", { token, new_password });
    return data;
  },

  async getMyProfile(): Promise<UserProfile> {
    const { data } = await api.get<UserProfile>("/users/me");
    return data;
  },

  async updateMyProfile(payload: Partial<UserProfile>): Promise<UserProfile> {
    const { data } = await api.put<UserProfile>("/users/me", payload);
    return data;
  },
};
