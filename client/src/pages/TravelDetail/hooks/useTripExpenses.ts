import { useCallback, useEffect, useState } from "react";
import { travelService, type ExpensePayload } from "../../../services/travelService";
import type { TripExpense } from "../../../types/models";

export function useTripExpenses(tripId: string) {
  const [items, setItems] = useState<TripExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await travelService.expenses(tripId));
    } catch {
      setError("Não foi possível carregar os gastos.");
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function create(payload: ExpensePayload) {
    await travelService.createExpense(tripId, payload);
    await load();
  }

  async function update(itemId: string, payload: Partial<ExpensePayload>) {
    await travelService.updateExpense(tripId, itemId, payload);
    await load();
  }

  async function remove(itemId: string) {
    await travelService.removeExpense(tripId, itemId);
    await load();
  }

  return { items, loading, error, load, create, update, remove };
}
