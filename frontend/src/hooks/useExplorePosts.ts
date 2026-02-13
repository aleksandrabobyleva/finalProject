import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getExplorePosts, type ExplorePost } from "../api/postsApi";

export function useExplorePosts() {
  const [posts, setPosts] = useState<ExplorePost[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  
  const seenRef = useRef<Set<string>>(new Set());

   
  const inFlightRef = useRef(false);

  const excludeIds = useMemo(() => posts.map((p) => p._id), [posts]);

  // ---------- LOAD ----------
  const loadMore = useCallback(async () => {
    if (inFlightRef.current) return;
    if (!hasMore) return;

    inFlightRef.current = true;
    setLoading(true);

    try {
      const data = await getExplorePosts({
        limit: 30,
        exclude: excludeIds,
      });

      const incoming = data?.items ?? [];

      const fresh = incoming.filter((p) => {
        if (!p?._id) return false;
        if (seenRef.current.has(p._id)) return false;
        seenRef.current.add(p._id);
        return true;
      });

      if (fresh.length) {
        setPosts((prev) => [...prev, ...fresh]);
      }

      setHasMore(data.hasMore ?? fresh.length > 0);
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }, [excludeIds, hasMore]);

  // initial load
  useEffect(() => {
    loadMore();
  }, []);

  // ---------- INFINITE SCROLL ----------
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [loadMore]);

  return {
    posts,
    loading,
    hasMore,
    sentinelRef,
  };
}