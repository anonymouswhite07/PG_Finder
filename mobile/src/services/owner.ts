import { api } from "@/services/api";
import { OwnerDashboardData, OwnerFavouritesCount, OwnerProfile, PGListing } from "@/types";

export const ownerService = {
  async getDashboard(): Promise<OwnerDashboardData> {
    const { data } = await api.get<OwnerDashboardData>("/owner/dashboard");
    return data;
  },

  async getFavouritesCount(): Promise<OwnerFavouritesCount> {
    const { data } = await api.get<OwnerFavouritesCount>("/owner/favourites/count");
    return data;
  },

  async updateProfile(payload: Partial<OwnerProfile>): Promise<OwnerProfile> {
    const { data } = await api.put<OwnerProfile>("/owner/profile", payload);
    return data;
  },

  async createPG(payload: Record<string, unknown>): Promise<PGListing> {
    const { data } = await api.post<PGListing>("/pg", payload);
    return data;
  },

  async updatePG(pgId: string, payload: Record<string, unknown>): Promise<PGListing> {
    const { data } = await api.put<PGListing>(`/pg/${pgId}`, payload);
    return data;
  },

  async uploadPGImages(pgId: string, uris: string[]): Promise<void> {
    if (!uris.length) return;
    const formData = new FormData();
    uris.forEach((uri, idx) => {
      const ext = uri.split(".").pop()?.toLowerCase() || "jpg";
      const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
      formData.append("files", {
        uri,
        name: `pg_photo_${idx}.${ext}`,
        type: mime,
      } as unknown as Blob);
    });
    await api.post(`/pg/${pgId}/images`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};
