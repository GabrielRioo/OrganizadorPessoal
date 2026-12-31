import type { PackingCategory, PackingItem } from "../types/models";
import { api } from "./api";

export type PackingItemPayload = {
  name: string;
  quantity?: number;
  category?: PackingCategory | null;
};

export const packingService = {
  list: () => api.get<PackingItem[]>("/api/packing-items"),
  create: (payload: PackingItemPayload) => api.post<PackingItem>("/api/packing-items", payload),
  update: (id: string, payload: Partial<PackingItemPayload>) =>
    api.patch<PackingItem>(`/api/packing-items/${id}`, payload),
  remove: (id: string) => api.delete(`/api/packing-items/${id}`),
};
