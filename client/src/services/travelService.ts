import type {
  ExpenseCategory,
  ItineraryCategory,
  ItineraryDay,
  ItineraryItem,
  PackingCategory,
  PaymentMethod,
  Trip,
  TripChecklistItem,
  TripExpense,
  TripNote,
  TripScope,
  TripShare,
  TripStatus,
} from "../types/models";
import { api } from "./api";

export type TripPayload = {
  name: string;
  destination: string;
  country: string;
  state?: string | null;
  city?: string | null;
  startDate: string;
  endDate: string;
  budget?: number | null;
  notes?: string | null;
  status?: TripStatus;
};

export type ItineraryItemPayload = {
  itineraryDayId: string;
  title: string;
  description?: string | null;
  location?: string | null;
  scheduledTime?: string | null;
  category?: ItineraryCategory | null;
  notes?: string | null;
};

export type ChecklistItemPayload = {
  name: string;
  quantity?: number;
  category?: PackingCategory | null;
};

export type ExpensePayload = {
  description: string;
  amount: number;
  date: string;
  category: ExpenseCategory;
  location?: string | null;
  paymentMethod?: PaymentMethod | null;
  notes?: string | null;
};

export type TripNotePayload = {
  title?: string | null;
  content: string;
};

export const travelService = {
  list: (q = "", scope: TripScope = "") => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (scope) params.set("scope", scope);
    const query = params.toString();
    return api.get<Trip[]>(query ? `/api/travels?${query}` : "/api/travels");
  },
  get: (id: string) => api.get<Trip>(`/api/travels/${id}`),
  create: (payload: TripPayload) => api.post<Trip>("/api/travels", payload),
  update: (id: string, payload: Partial<TripPayload>) => api.patch<Trip>(`/api/travels/${id}`, payload),
  remove: (id: string) => api.delete(`/api/travels/${id}`),
  shareCandidates: () => api.get<TripShare[]>("/api/travels/share-candidates"),
  share: (tripId: string, userId: string) => api.post<TripShare[]>(`/api/travels/${tripId}/shares`, { userId }),
  unshare: (tripId: string, userId: string) => api.delete(`/api/travels/${tripId}/shares/${userId}`),
  leave: (tripId: string) => api.delete(`/api/travels/${tripId}/leave`),

  itinerary: (tripId: string) => api.get<ItineraryDay[]>(`/api/travels/${tripId}/itinerary`),
  createActivity: (tripId: string, payload: ItineraryItemPayload) =>
    api.post<ItineraryItem>(`/api/travels/${tripId}/itinerary`, payload),
  updateActivity: (tripId: string, itemId: string, payload: Partial<ItineraryItemPayload> & { isCompleted?: boolean }) =>
    api.patch<ItineraryItem>(`/api/travels/${tripId}/itinerary/${itemId}`, payload),
  removeActivity: (tripId: string, itemId: string) => api.delete(`/api/travels/${tripId}/itinerary/${itemId}`),

  checklist: (tripId: string) => api.get<TripChecklistItem[]>(`/api/travels/${tripId}/checklist`),
  importChecklist: (tripId: string) =>
    api.post<{ imported: number; skipped: number; items: TripChecklistItem[] }>(
      `/api/travels/${tripId}/checklist/import`,
      {},
    ),
  createChecklistItem: (tripId: string, payload: ChecklistItemPayload) =>
    api.post<TripChecklistItem>(`/api/travels/${tripId}/checklist`, payload),
  updateChecklistItem: (
    tripId: string,
    itemId: string,
    payload: Partial<ChecklistItemPayload> & { isPrepared?: boolean },
  ) => api.patch<TripChecklistItem>(`/api/travels/${tripId}/checklist/${itemId}`, payload),
  removeChecklistItem: (tripId: string, itemId: string) => api.delete(`/api/travels/${tripId}/checklist/${itemId}`),

  expenses: (tripId: string) => api.get<TripExpense[]>(`/api/travels/${tripId}/expenses`),
  createExpense: (tripId: string, payload: ExpensePayload) =>
    api.post<TripExpense>(`/api/travels/${tripId}/expenses`, payload),
  updateExpense: (tripId: string, itemId: string, payload: Partial<ExpensePayload>) =>
    api.patch<TripExpense>(`/api/travels/${tripId}/expenses/${itemId}`, payload),
  removeExpense: (tripId: string, itemId: string) => api.delete(`/api/travels/${tripId}/expenses/${itemId}`),

  notes: (tripId: string) => api.get<TripNote[]>(`/api/travels/${tripId}/notes`),
  createNote: (tripId: string, payload: TripNotePayload) => api.post<TripNote>(`/api/travels/${tripId}/notes`, payload),
  updateNote: (tripId: string, itemId: string, payload: Partial<TripNotePayload>) =>
    api.patch<TripNote>(`/api/travels/${tripId}/notes/${itemId}`, payload),
  removeNote: (tripId: string, itemId: string) => api.delete(`/api/travels/${tripId}/notes/${itemId}`),
};
