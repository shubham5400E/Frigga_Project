import { useCallback, useEffect, useState } from 'react';
import { listEntriesRequest } from '../api/entriesApi';

export function useEntries({ q, status, tag, page, limit = 8 }) {
  const [entries, setEntries] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit,
    totalPages: 1,
  });
  const [availableTags, setAvailableTags] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchEntries() {
      setIsLoading(true);
      setError('');
      try {
        const data = await listEntriesRequest({ q, status, tag, page, limit });
        if (!active) return;
        setEntries(data.entries);
        setPagination(data.pagination);
        setAvailableTags(data.availableTags || []);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load bug entries.');
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    fetchEntries();
    return () => {
      active = false;
    };
  }, [q, status, tag, page, limit, reloadKey]);

  return {
    entries,
    pagination,
    availableTags,
    isLoading,
    error,
    reload,
  };
}
