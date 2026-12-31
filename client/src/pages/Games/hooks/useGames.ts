import { useCallback, useEffect, useRef, useState } from "react";
import type { Game, GameStatus } from "../../../types/models";
import {
  gameService,
  type GameFilters,
  type GamePayload,
  type GameQueuePreview,
  type GameSort,
} from "../../../services/gameService";

const pageSize = 24;

function mergeById<T extends { id: string }>(current: T[], updated: T[]): T[] {
  const byId = new Map(updated.map((item) => [item.id, item]));
  return current.map((item) => byId.get(item.id) ?? item);
}

export function useGames() {
  const [items, setItems] = useState<Game[]>([]);
  const [queuePreview, setQueuePreview] = useState<GameQueuePreview[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [count, setCount] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [filters, setFilters] = useState<GameFilters>({
    q: "",
    status: "",
    platform: "",
    sort: "queue",
    invert: false,
    page: 1,
    pageSize,
  });
  const requestId = useRef(0);

  const loadPlatforms = useCallback(async () => {
    try {
      setPlatforms(await gameService.platforms());
    } catch {
      setPlatforms([]);
    }
  }, []);

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setError(null);
    setRefreshing(true);
    try {
      const data = await gameService.list(filters);
      if (currentRequest !== requestId.current) {
        return;
      }
      setItems(data.items);
      setQueuePreview(data.queuePreview ?? []);
      setCount(data.count);
      setPageCount(data.pageCount);
      if ((filters.page ?? 1) > data.pageCount) {
        setFilters((current) => ({ ...current, page: data.pageCount }));
      }
      if (data.items.length > 0) {
        void gameService
          .enrichCovers(data.items.map((item) => item.id))
          .then((updated) => {
            if (currentRequest !== requestId.current) {
              return;
            }
            setItems((current) => mergeById(current, updated));
          })
          .catch(() => undefined);
      }
    } catch {
      if (currentRequest !== requestId.current) {
        return;
      }
      setError("Não foi possível carregar os jogos.");
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [filters]);

  useEffect(() => {
    void loadPlatforms();
  }, [loadPlatforms]);

  useEffect(() => {
    const delay = filters.q ? 250 : 0;
    const timer = window.setTimeout(() => {
      void load();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [load, filters.q]);

  async function create(payload: GamePayload) {
    await gameService.create(payload);
    await Promise.all([load(), loadPlatforms()]);
  }

  async function update(id: string, payload: Partial<GamePayload>) {
    await gameService.update(id, payload);
    await Promise.all([load(), loadPlatforms()]);
  }

  async function remove(id: string) {
    await gameService.remove(id);
    await Promise.all([load(), loadPlatforms()]);
  }

  function resetPage(next: GameFilters): GameFilters {
    return { ...next, page: 1 };
  }

  function setQuery(q: string) {
    setFilters((current) => resetPage({ ...current, q }));
  }

  function setStatus(status: GameStatus | "") {
    setFilters((current) => resetPage({ ...current, status }));
  }

  function setPlatform(platform: string) {
    setFilters((current) => resetPage({ ...current, platform }));
  }

  function setSort(sort: GameSort) {
    setFilters((current) => resetPage({ ...current, sort }));
  }

  function setInvert(invert: boolean) {
    setFilters((current) => resetPage({ ...current, invert }));
  }

  function setPage(page: number) {
    setFilters((current) => ({ ...current, page }));
  }

  return {
    items,
    queuePreview,
    loading,
    refreshing,
    error,
    filters,
    platforms,
    count,
    page: filters.page ?? 1,
    pageCount,
    load,
    create,
    update,
    remove,
    setQuery,
    setStatus,
    setPlatform,
    setSort,
    setInvert,
    setPage,
  };
}
