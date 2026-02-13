import React from "react";
import { Heart, MessageCircle, Send } from "lucide-react";
import type { FeedPost } from "../../api/feedApi";
import { timeAgo } from "../../hooks/usePostModal";

export default function PostModalActions({
  post,
  likes,
  onLike,
  onFocusComment,
}: {
  post: FeedPost;
  likes: number;
  onLike: () => void;
  onFocusComment: () => void;
}) {
  return (
    <div className="border-t border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onLike}
            className="hover:opacity-70"
            aria-label="Like">
            <Heart
              className={`w-6 h-6 ${
                post.isLikedByUser ? "text-red-500 fill-red-500" : "text-black"
              }`}
            />
          </button>

          <button
            onClick={onFocusComment}
            className="hover:opacity-70"
            aria-label="Comment">
            <MessageCircle className="w-6 h-6 text-black" />
          </button>

          
        </div>

       
      </div>

      <div className="mt-2 text-[13px] font-semibold">
        {likes.toLocaleString()} likes
      </div>
      <div className="mt-1 text-[11px] text-gray-400">
        {timeAgo(post.created_at)}
      </div>
    </div>
  );
}
