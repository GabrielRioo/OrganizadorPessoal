import { useCallback, useEffect, useState } from "react";
import { packingService, type PackingItemPayload } from "../../../services/packingService";
import type { PackingItem } from "../../../types/models";

export function usePackingItems() {
  const [items, setItems] = useState<PackingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }
    setError(null);
    try {
      setItems(await packingService.list());
    } catch {
      setError("Não foi possível carregar o checklist geral.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function create(payload: PackingItemPayload) {
    await packingService.create(payload);
    await load(true);
  }

  async function update(id: string, payload: Partial<PackingItemPayload>) {
    const updated = await packingService.update(id, payload);
    setItems((current) => current.map((item) => (item.id === id ? updated : item)));
  }

  async function remove(id: string) {
    await packingService.remove(id);
    setItems((current) => current.filter((item) => item.id !== id));
  }

  return { items, loading, error, load, create, update, remove };
}
