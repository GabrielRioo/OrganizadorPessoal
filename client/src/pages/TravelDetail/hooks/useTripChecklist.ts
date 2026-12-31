import { useCallback, useEffect, useState } from "react";
import { travelService, type ChecklistItemPayload } from "../../../services/travelService";
import type { TripChecklistItem } from "../../../types/models";

export function useTripChecklist(tripId: string) {
  const [items, setItems] = useState<TripChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }
    setError(null);
    try {
      setItems(await travelService.checklist(tripId));
    } catch {
      setError("Não foi possível carregar o checklist.");
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function create(payload: ChecklistItemPayload) {
    await travelService.createChecklistItem(tripId, payload);
    await load(true);
  }

  async function update(itemId: string, payload: Partial<ChecklistItemPayload> & { isPrepared?: boolean }) {
    const updated = await travelService.updateChecklistItem(tripId, itemId, payload);
    setItems((current) => current.map((item) => (item.id === itemId ? updated : item)));
  }

  async function remove(itemId: string) {
    await travelService.removeChecklistItem(tripId, itemId);
    setItems((current) => current.filter((item) => item.id !== itemId));
  }

  async function importLibrary() {
    const result = await travelService.importChecklist(tripId);
    setItems(result.items);
    return result;
  }

  return { items, loading, error, load, create, update, remove, importLibrary };
}
