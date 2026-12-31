import { useCallback, useEffect, useState } from "react";
import { travelService } from "../../../services/travelService";
import type { Trip } from "../../../types/models";

export function useTripDetail(tripId: string | undefined) {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!tripId) {
      setTrip(null);
      setLoading(false);
      setError("Viagem não encontrada.");
      return;
    }
    if (!silent) {
      setLoading(true);
    }
    setError(null);
    try {
      setTrip(await travelService.get(tripId));
    } catch {
      setTrip(null);
      setError("Não foi possível carregar a viagem.");
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    function refresh() {
      if (document.visibilityState === "visible") {
        void load(true);
      }
    }
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  return { trip, loading, error, load };
}
