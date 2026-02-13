import React, { useEffect, useState } from "react";
import { Heart, MessageCircle } from "lucide-react";
import { likePost, unlikePost } from "../../api/feedApi";

export default function PostFooter({
  postId,
  username,
  caption,
  initialLiked,
  initialLikeCount,
  initialCommentCount,
  onOpenComments,
}: {
  postId: string;
  username: string;
  caption?: string;
  initialLiked: boolean;
  initialLikeCount: number;
  initialCommentCount: number;
  onOpenComments: () => void;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [commentCount, setCommentCount] = useState(initialCommentCount);

  useEffect(() => setLiked(initialLiked), [initialLiked]);
  useEffect(() => setLikeCount(initialLikeCount), [initialLikeCount]);
  useEffect(() => setCommentCount(initialCommentCount), [initialCommentCount]);

  const toggleLike = async () => {
    const next = !liked;

    setLiked(next);
    setLikeCount((c) => (next ? c + 1 : Math.max(0, c - 1)));

    try {
      if (next) {
        const r: any = await likePost(postId);
        if (r?.like_count != null) setLikeCount(r.like_count);
      } else {
        const r: any = await unlikePost(postId);
        if (r?.like_count != null) setLikeCount(r.like_count);
      }
    } catch (e) {
      console.error(e);
      setLiked(!next);
      setLikeCount((c) => (!next ? c + 1 : Math.max(0, c - 1)));
    }
  };

  return (
    <div className="mt-4 text-[12px]">
      <div className="flex gap-4 items-center mb-2">
        <button
          onClick={toggleLike}
          className="hover:opacity-70"
          aria-label="Like">
          <Heart
            className={`w-6 h-6 ${liked ? "text-red-500 fill-red-500" : "text-black"}`}
          />
        </button>

        <button
          onClick={onOpenComments}
          className="hover:opacity-70"
          aria-label="Comment">
          <MessageCircle className="w-6 h-6 text-black" />
        </button>
      </div>

      <div className="font-semibold mb-2">{likeCount} likes</div>

      <div className="mb-2">
        <b className="font-bold mr-1">{username}</b>
        {caption || ""}
      </div>

      <div className="mb-1">
        <button
          onClick={onOpenComments}
          className="text-[var(--color-secondary-text)]">
          View all {commentCount} comments
        </button>
      </div>
    </div>
  );
}
