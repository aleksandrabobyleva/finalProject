import React from "react";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import type { FeedPost, PostComment } from "../../api/feedApi";
import { timeAgo } from "../../hooks/usePostModal";

function Avatar({ src, alt = "" }: { src: string; alt?: string }) {
  return (
    <span
      className="
        inline-flex
        w-8 h-8 min-w-8 min-h-8 max-w-8 max-h-8
        rounded-full overflow-hidden
        shrink-0
        bg-gray-200
      ">
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover block"
        draggable={false}
      />
    </span>
  );
}

export default function PostModalComments({
  post,
  username,
  avatar,
  loading,
  comments,
  onLikeComment,
  onDeleteComment,
}: {
  post: FeedPost;
  username: string;
  avatar: string;
  loading: boolean;
  comments: PostComment[];
  onLikeComment: (c: PostComment) => void;
  onDeleteComment: (c: PostComment) => void;
}) {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-4">
      {/* Caption */}
      <div className="flex gap-3 mb-5">
        <Link to={`/profile/${username}`} className="shrink-0">
          <Avatar src={avatar} />
        </Link>

        <div className="text-[13px] leading-5">
          <Link to={`/profile/${username}`} className="font-semibold mr-2">
            {username}
          </Link>
          <span className="break-words">{post.content}</span>
          <div className="mt-2 text-[11px] text-gray-400">
            {timeAgo(post.created_at)}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-[13px] text-gray-400">Loading comments...</div>
      ) : (
        <div className="space-y-5">
          {comments.map((c) => (
            <div key={c._id} className="flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <Link to={`/profile/${c.author.username}`} className="shrink-0">
                  <Avatar
                    src={
                      c.author.profile_image || "https://via.placeholder.com/40"
                    }
                  />
                </Link>

                <div className="text-[13px] leading-5">
                  <div>
                    <Link
                      to={`/profile/${c.author.username}`}
                      className="font-semibold mr-2">
                      {c.author.username}
                    </Link>

                    <span className="break-words">{c.content}</span>
                  </div>

                  <div className="mt-1 flex items-center gap-3 text-[11px] text-gray-400">
                    <span>{timeAgo(c.created_at)}</span>

                    {(c.like_count ?? 0) > 0 && (
                      <span className="font-semibold text-gray-500">
                        Likes: {c.like_count}
                      </span>
                    )}

                    <button className="hover:underline">Reply</button>

                    {c.isAuthor && (
                      <button
                        onClick={() => onDeleteComment(c)}
                        className="hover:underline">
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={() => onLikeComment(c)}
                className="hover:opacity-70 pt-1">
                <Heart
                  className={`w-[14px] h-[14px] ${
                    c.isLikedByUser
                      ? "text-red-500 fill-red-500"
                      : "text-gray-500"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
