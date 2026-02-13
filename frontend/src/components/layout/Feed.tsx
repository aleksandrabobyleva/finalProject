import React, { useEffect, useMemo, useRef, useState } from "react";
import PostCard from "../postCard/PostCard";
import PostModal from "../modal/PostModal";
import { getFeed, getPostById, type FeedPost } from "../../api/feedApi";
import { useCurrentUser } from "../../hooks/userHooks";

export default function Feed() {
  const { user } = useCurrentUser();

  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const seen = useRef(new Set<string>());

  // modal
  const [open, setOpen] = useState(false);
  const [modalPost, setModalPost] = useState<FeedPost | null>(null);

  const isMine = (p: FeedPost) => {
    if ((p as any).isAuthor === true) return true;

    const myId = (user as any)?._id || (user as any)?.id;
    const authorId = (p as any)?.author?._id || (p as any)?.author?.id;
    if (myId && authorId) return String(myId) === String(authorId);

    return false;
  };

  const appendUnique = (items: FeedPost[]) => {
    const notMine = items.filter((p) => p?._id && !isMine(p));

    const fresh = notMine.filter((p) => p?._id && !seen.current.has(p._id));
    fresh.forEach((p) => seen.current.add(p._id));

    setPosts((prev) => [...prev, ...fresh]);
  };

  const loadMore = async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    try {
      const r = await getFeed(page);

      const items = Array.isArray(r?.items) ? r.items : [];
      appendUnique(items);

      if (typeof r?.hasMore === "boolean") setHasMore(r.hasMore);
      else setHasMore(items.length > 0);

      setPage((p) => p + 1);
    } catch (e) {
      console.error(e);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  // initial
  useEffect(() => {
    loadMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // infinite scroll
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { threshold: 0.1 },
    );

    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMore, loading, page]);

  const uiPosts = useMemo(() => posts, [posts]);

  const openPostModal = async (postId: string) => {
    setOpen(true);
    try {
      const data = await getPostById(postId);
      setModalPost(data);
    } catch (e) {
      console.error(e);
      setOpen(false);
    }
  };

  const updatePostInFeed = (nextPost: FeedPost) => {
    if (isMine(nextPost)) {
      setPosts((prev) => prev.filter((p) => p._id !== nextPost._id));
      return;
    }

    setPosts((prev) =>
      prev.map((p) => (p._id === nextPost._id ? { ...p, ...nextPost } : p)),
    );
  };

  return (
    <>
      <div className="flex flex-col gap-6 items-center w-full">
        <div className="w-full max-w-[470px]">
          {uiPosts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onOpenPost={() => openPostModal(post._id)}
              onPostUpdated={(p) => updatePostInFeed(p)}
              hideActions  
            />
          ))}

          <div ref={sentinelRef} className="h-10" />

          {!loading && hasMore && (
            <div className="py-4 flex justify-center">
              <button
                onClick={loadMore}
                className="text-sm font-semibold text-[var(--color-primary-button)] hover:opacity-80">
                Load more
              </button>
            </div>
          )}

          {loading && (
            <div className="py-6 text-center text-sm text-gray-500">
              Loading...
            </div>
          )}

          {!loading && !hasMore && <FeedEnd />}
        </div>
      </div>

      <PostModal
        open={open}
        post={modalPost}
        onClose={() => setOpen(false)}
        onPostUpdated={(p) => {
          setModalPost(p);
          updatePostInFeed(p);
        }}
      />
    </>
  );
}

function FeedEnd() {
  return (
    <div className="py-10 flex items-center justify-center">
      <div className="w-full pt-10 flex flex-col items-center gap-2">
        <InstagramCheck />
        <div className="text-sm font-semibold">You've seen all the updates</div>
        <div className="text-xs text-gray-400">
          You have viewed all new publications
        </div>
      </div>
    </div>
  );
}

function InstagramCheck() {
  return (
    <div
      className="w-12 h-12 rounded-full p-[2px]"
      style={{
        background:
          "conic-gradient(from 180deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5, #feda75)",
      }}>
      <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
        <span className="text-2xl">✓</span>
      </div>
    </div>
  );
}
