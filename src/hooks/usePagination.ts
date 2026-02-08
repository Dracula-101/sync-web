import { useState, useEffect, useCallback } from 'react';
import { logError } from '../utils/errorHandler';

interface UsePaginationOptions<T> {
  fetchFn: (page: number, limit: number) => Promise<T[]>;
  limit?: number;
  initialPage?: number;
}

export function usePagination<T>({ fetchFn, limit = 20, initialPage = 1 }: UsePaginationOptions<T>) {
  const [data, setData] = useState<T[]>([]);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    setError(null);

    try {
      const newData = await fetchFn(page, limit);

      if (newData.length === 0 || newData.length < limit) {
        setHasMore(false);
      }

      setData((prev) => [...prev, ...newData]);
      setPage((prev) => prev + 1);
    } catch (err) {
      logError('Pagination', err, { page, limit });
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [fetchFn, page, limit, loading, hasMore]);

  const refresh = useCallback(async () => {
    setData([]);
    setPage(initialPage);
    setHasMore(true);
    setError(null);
  }, [initialPage]);

  useEffect(() => {
    if (data.length === 0 && !loading && hasMore) {
      loadMore();
    }
  }, [data.length, loading, hasMore, loadMore]);

  return {
    data,
    loading,
    error,
    hasMore,
    loadMore,
    refresh,
  };
}
