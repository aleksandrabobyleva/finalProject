import { useEffect, useMemo, useState } from "react";
import {
  addUserToSearch,
  clearSearchHistory,
  searchUsers,
  type SearchUser,
} from "../api/userApi";
import { useCurrentUser } from "./userHooks";

function useDebouncedValue<T>(value: T, delay = 250) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return debounced;
}

export function useUserSearch(searchQuery: string) {
  const { user, loading: meLoading } = useCurrentUser();

  const debounced = useDebouncedValue(searchQuery.trim(), 250);

  const [results, setResults] = useState<SearchUser[]>([]);
  const [loading, setLoading] = useState(false);

  const recent = useMemo(() => {
    const anyUser: any = user;
    return (anyUser?.search ?? []) as Array<{
      username: string;
      profile_image?: string;
      _id?: string;
    }>;
  }, [user]);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      if (!debounced) {
        setResults([]);
        return;
      }

      setLoading(true);
      try {
        const data = await searchUsers(debounced);
        if (!cancelled) setResults(data);
      } catch (e) {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  const onPickUser = async (username: string) => {
    try {
      await addUserToSearch(username);
    } catch {}
  };

  const onClearAll = async () => {
    try {
      await clearSearchHistory();
    } catch {}
  };

  return {
    meLoading,
    recent,
    results,
    loading,
    onPickUser,
    onClearAll,
  };
}
