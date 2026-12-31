import { useCallback, useEffect, useState } from "react";
import { travelService, type ItineraryItemPayload } from "../../../services/travelService";
import type { ItineraryDay } from "../../../types/models";

export function useTripItinerary(tripId: string) {
  const [days, setDays] = useState<ItineraryDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setDays(await travelService.itinerary(tripId));
    } catch {
      setError("Não foi possível carregar o roteiro.");
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function create(payload: ItineraryItemPayload) {
    await travelService.createActivity(tripId, payload);
    await load();
  }

  async function update(itemId: string, payload: Partial<ItineraryItemPayload> & { isCompleted?: boolean }) {
    await travelService.updateActivity(tripId, itemId, payload);
    await load();
  }

  async function remove(itemId: string) {
    await travelService.removeActivity(tripId, itemId);
    await load();
  }

  return { days, loading, error, load, create, update, remove };
}
