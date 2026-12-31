import { useCallback, useEffect, useState } from "react";
import type { Trip, TripScope } from "../../../types/models";
import { travelService } from "../../../services/travelService";

export function useTravels() {
  const [items, setItems] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQuery] = useState("");
  const [scope, setScope] = useState<TripScope>("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await travelService.list(q, scope));
    } catch {
      setError("Não foi possível carregar as viagens.");
    } finally {
      setLoading(false);
    }
  }, [q, scope]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 250);
    return () => window.clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    function refresh() {
      if (document.visibilityState === "visible") {
        void load();
      }
    }
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  async function remove(id: string) {
    await travelService.remove(id);
    await load();
  }

  return { items, loading, error, q, scope, setQuery, setScope, load, remove };
}
