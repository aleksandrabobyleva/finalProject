import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import Sidebar from "../components/layout/Sidebar";
import PostModal from "../components/modal/PostModal";
import PostTile from "../components/postCard/PostTile";

import { getPostById, type ExplorePost } from "../api/postsApi";
import { useExplorePosts } from "../hooks/useExplorePosts";

type Tile = {
  post: ExplorePost;
  style: React.CSSProperties;
  tall?: boolean;
};

// ---------------- END UI ----------------

function ExploreEnd() {
  return (
    <div className="py-16 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-center">
        <ExploreCheck />
        <div className="text-sm font-semibold text-gray-900">
          You&apos;re all caught up
        </div>
        <div className="text-xs text-gray-400 max-w-[240px]">
          You&apos;ve seen all the posts in Explore
        </div>
      </div>
    </div>
  );
}

function ExploreCheck() {
  return (
    <div
      className="w-14 h-14 rounded-full p-[2px]"
      style={{
        background:
          "conic-gradient(from 180deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5, #feda75)",
      }}
    >
      <div className="w-full h-full rounded-full bg-white flex items-center justify-center shadow-sm">
        <span className="text-2xl font-semibold text-gray-700">✓</span>
      </div>
    </div>
  );
}

// ---------------- PAGE ----------------

export default function ExplorePage() {
  const { posts, loading, hasMore, sentinelRef } = useExplorePosts();

  // ---------------- MODAL ----------------
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalPost, setModalPost] = useState<any>(null);

  const openPost = useCallback(async (id: string) => {
    setIsModalOpen(true);
    const data = await getPostById(id);
    setModalPost(data);
  }, []);

  // --- GRID SIZING ---
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [rowPx, setRowPx] = useState<number>(0);
  const GAP_PX = 4;

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;

    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const col = (w - GAP_PX * 2) / 3;
      setRowPx(Math.floor(col));
    });

    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const gridStyle = useMemo<React.CSSProperties>(
    () => ({
      gridTemplateColumns: "repeat(3, 1fr)",
      gridAutoRows: rowPx ? `${rowPx}px` : "1fr",
    }),
    [rowPx]
  );

  // ---------------- MOSAIC ----------------
  const tiles = useMemo<Tile[]>(() => {
    const result: Tile[] = [];
    const blockSize = 10;

    for (let i = 0; i < posts.length; i += blockSize) {
      const block = posts.slice(i, i + blockSize);
      if (!block.length) break;

      const blockIndex = Math.floor(i / blockSize);
      const rowStart = blockIndex * 4 + 1;
      const mirror = blockIndex % 2 === 1;

      const [p0, p1, p2, p3, p4, p5, p6, p7, p8, p9] = block;

      if (!mirror) {
        if (p0)
          result.push({
            post: p0,
            tall: true,
            style: { gridColumn: 1, gridRow: `${rowStart} / span 2` },
          });

        if (p1) result.push({ post: p1, style: { gridColumn: 2, gridRow: rowStart } });
        if (p2) result.push({ post: p2, style: { gridColumn: 3, gridRow: rowStart } });
        if (p3) result.push({ post: p3, style: { gridColumn: 2, gridRow: rowStart + 1 } });
        if (p4) result.push({ post: p4, style: { gridColumn: 3, gridRow: rowStart + 1 } });

        if (p5) result.push({ post: p5, style: { gridColumn: 1, gridRow: rowStart + 2 } });
        if (p6) result.push({ post: p6, style: { gridColumn: 2, gridRow: rowStart + 2 } });

        if (p7)
          result.push({
            post: p7,
            tall: true,
            style: { gridColumn: 3, gridRow: `${rowStart + 2} / span 2` },
          });

        if (p8) result.push({ post: p8, style: { gridColumn: 1, gridRow: rowStart + 3 } });
        if (p9) result.push({ post: p9, style: { gridColumn: 2, gridRow: rowStart + 3 } });
      } else {
        if (p0)
          result.push({
            post: p0,
            tall: true,
            style: { gridColumn: 3, gridRow: `${rowStart} / span 2` },
          });

        if (p1) result.push({ post: p1, style: { gridColumn: 1, gridRow: rowStart } });
        if (p2) result.push({ post: p2, style: { gridColumn: 2, gridRow: rowStart } });
        if (p3) result.push({ post: p3, style: { gridColumn: 1, gridRow: rowStart + 1 } });
        if (p4) result.push({ post: p4, style: { gridColumn: 2, gridRow: rowStart + 1 } });

        if (p5) result.push({ post: p5, style: { gridColumn: 2, gridRow: rowStart + 2 } });
        if (p6) result.push({ post: p6, style: { gridColumn: 3, gridRow: rowStart + 2 } });

        if (p7)
          result.push({
            post: p7,
            tall: true,
            style: { gridColumn: 1, gridRow: `${rowStart + 2} / span 2` },
          });

        if (p8) result.push({ post: p8, style: { gridColumn: 2, gridRow: rowStart + 3 } });
        if (p9) result.push({ post: p9, style: { gridColumn: 3, gridRow: rowStart + 3 } });
      }
    }

    return result;
  }, [posts]);

  // ---------------- UI ----------------
  return (
    <>
      <Sidebar />

      <div className="min-h-screen bg-white md:ml-[72px] xl:ml-[244px]">
        <div className="max-w-[935px] mx-auto px-4 pt-6">
          {/* GRID */}
          <div ref={gridRef} className="grid gap-1" style={gridStyle}>
            {tiles.map(({ post, style }) => (
              <PostTile
                key={post._id}
                style={style}
                image={post.image}
                likeCount={post.like_count ?? 0}
                commentsCount={post.commentsCount ?? 0}
                mediaCount={post.media_count ?? 1}
                onClick={() => openPost(post._id)}
              />
            ))}
          </div>

          {/* INFINITE SCROLL TRIGGER */}
          <div ref={sentinelRef} className="h-16" />

          {loading && (
            <div className="py-6 text-center text-sm text-gray-500">
              Loading...
            </div>
          )}

          {!loading && !hasMore && <ExploreEnd />}
        </div>
      </div>

      <PostModal
        open={isModalOpen}
        post={modalPost}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}