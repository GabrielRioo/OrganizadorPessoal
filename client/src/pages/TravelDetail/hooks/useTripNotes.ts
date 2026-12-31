import { useCallback, useEffect, useState } from "react";
import { travelService, type TripNotePayload } from "../../../services/travelService";
import type { TripNote } from "../../../types/models";

export function useTripNotes(tripId: string) {
  const [items, setItems] = useState<TripNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await travelService.notes(tripId));
    } catch {
      setError("Não foi possível carregar as anotações.");
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function create(payload: TripNotePayload) {
    await travelService.createNote(tripId, payload);
    await load();
  }

  async function update(itemId: string, payload: Partial<TripNotePayload>) {
    await travelService.updateNote(tripId, itemId, payload);
    await load();
  }

  async function remove(itemId: string) {
    await travelService.removeNote(tripId, itemId);
    await load();
  }

  return { items, loading, error, load, create, update, remove };
}
