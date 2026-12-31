import { useCallback, useEffect, useRef, useState } from "react";
import type { MediaItem, MediaKind, MediaStatus } from "../../../types/models";
import { mediaService, type MediaFilters, type MediaPayload } from "../../../services/mediaService";

const pageSize = 24;

function mergeById<T extends { id: string }>(current: T[], updated: T[]): T[] {
  const byId = new Map(updated.map((item) => [item.id, item]));
  return current.map((item) => byId.get(item.id) ?? item);
}

export function useMedia() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [filters, setFilters] = useState<MediaFilters>({
    q: "",
    kind: "",
    status: "",
    page: 1,
    pageSize,
  });
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setError(null);
    setRefreshing(true);
    try {
      const data = await mediaService.list(filters);
      if (currentRequest !== requestId.current) {
        return;
      }
      setItems(data.items);
      setCount(data.count);
      setPageCount(data.pageCount);
      if ((filters.page ?? 1) > data.pageCount) {
        setFilters((current) => ({ ...current, page: data.pageCount }));
      }
      if (data.items.length > 0) {
        void mediaService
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
      setError("Não foi possível carregar filmes, séries e animes.");
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [filters]);

  useEffect(() => {
    const delay = filters.q ? 250 : 0;
    const timer = window.setTimeout(() => {
      void load();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [load, filters.q]);

  async function create(payload: MediaPayload) {
    await mediaService.create(payload);
    await load();
  }

  async function update(id: string, payload: Partial<MediaPayload>) {
    await mediaService.update(id, payload);
    await load();
  }

  async function remove(id: string) {
    await mediaService.remove(id);
    await load();
  }

  function resetPage(next: MediaFilters): MediaFilters {
    return { ...next, page: 1 };
  }

  return {
    items,
    loading,
    refreshing,
    error,
    filters,
    count,
    page: filters.page ?? 1,
    pageCount,
    load,
    create,
    update,
    remove,
    setQuery: (q: string) => setFilters((current) => resetPage({ ...current, q })),
    setKind: (kind: MediaKind | "") => setFilters((current) => resetPage({ ...current, kind })),
    setStatus: (status: MediaStatus | "") => setFilters((current) => resetPage({ ...current, status })),
    setPage: (page: number) => setFilters((current) => ({ ...current, page })),
  };
}
