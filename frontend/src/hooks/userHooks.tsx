import { useCallback, useEffect, useState } from "react";
import { getMe } from "../api/userApi";

export interface User {
  username: string;
  email: string;
  avatar?: string;

  unread_notifications_count?: number;
  profile_image?: string;
}

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      setError(null);
      const data = await getMe();
      setUser(data);
      return data;
    } catch (err: any) {
      console.error("useCurrentUser error:", err);
      setError(
        err?.response?.data?.message || err?.message || "Ошибка запроса",
      );
      setUser(null);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch().catch(() => {});
  }, [refetch]);

  return { user, loading, error, refetch };
}
