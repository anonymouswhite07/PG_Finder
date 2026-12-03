import { api } from "@/services/api";
import { PGListing, PaginatedPGs } from "@/types";

export interface PGFilterParams {
  search?: string;
  city?: string;
  locality?: string;
  gender?: string;
  room_type?: string;
  food?: boolean;
  sharing?: number;
  min_rent?: number;
  max_rent?: number;
  lat?: number;
  lng?: number;
  radius_km?: number;
  sort_by?: string;
  page?: number;
  limit?: number;
}

export const pgService = {
  async list(params: PGFilterParams = {}): Promise<PaginatedPGs> {
    const { data } = await api.get<PaginatedPGs>("/pg", { params });
    return data;
  },

  async getById(id: string): Promise<PGListing> {
    const { data } = await api.get<PGListing>(`/pg/${id}`);
    return data;
  },

  async getRecentlyViewed(): Promise<PGListing[]> {
    const { data } = await api.get<PGListing[]>("/pg/recently-viewed");
    return data;
  },

  async addFavourite(pgId: string): Promise<void> {
    await api.post(`/favourites/${pgId}`);
  },

  async removeFavourite(pgId: string): Promise<void> {
    await api.delete(`/favourites/${pgId}`);
  },

  async listFavourites(): Promise<PGListing[]> {
    const { data } = await api.get<PGListing[]>("/favourites");
    return data;
  },

  async saveComparison(pgIds: string[]): Promise<{ items: PGListing[] }> {
    const { data } = await api.post<{ items: PGListing[] }>("/comparison", { pg_ids: pgIds });
    return data;
  },

  async getComparison(): Promise<{ items: PGListing[] }> {
    const { data } = await api.get<{ items: PGListing[] }>("/comparison");
    return data;
  },
};
