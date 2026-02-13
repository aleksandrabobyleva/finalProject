import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import { getPostById } from "../api/postsApi";

export default function PostPage() {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    getPostById(id)
      .then(setPost)
      .catch((e) => console.error(e));
  }, [id]);

  if (!post) {
    return (
      <>
        <Sidebar />
        <div className="min-h-screen bg-white md:ml-[72px] xl:ml-[244px] flex items-center justify-center">
          Loading...
        </div>
      </>
    );
  }

  return (
    <>
      <Sidebar />
      <div className="min-h-screen bg-white md:ml-[72px] xl:ml-[244px] flex justify-center">
        <div className="max-w-[935px] w-full px-4 pt-8">
          <div className="bg-white border border-[var(--color-separator)] rounded-lg overflow-hidden">
            <img src={post.image} alt="" className="w-full object-cover" />
            <div className="p-4">
              <div className="font-semibold">{post.author?.username}</div>
              <div className="text-sm text-[var(--color-secondary-text)] mt-2">
                {post.content}
              </div>
              <div className="mt-3 text-sm">
                ❤️ {post.like_count} · 💬 {post.comment_count ?? 0}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
