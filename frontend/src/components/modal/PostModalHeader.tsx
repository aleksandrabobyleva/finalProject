import React, { useState } from "react";
import { Link } from "react-router-dom";
import type { FeedPost } from "../../api/feedApi";
import { deletePost } from "../../api/postsApi";
import PostEditModal from "./PostEditModal";

export default function PostModalHeader({
  post,
  username,
  avatar,
  isAuthor,
  busyFollow,
  onToggleFollow,

  onPostEdited,
  onPostDeleted,

  onCloseModal,
}: {
  post: FeedPost;
  username: string;
  avatar: string;
  isAuthor: boolean;
  busyFollow: boolean;
  onToggleFollow: () => void;

  onPostEdited?: (postId: string, nextCaption: string) => void;
  onPostDeleted?: (postId: string) => void;

  onCloseModal?: () => void;
}) {
  const [actionsOpen, setActionsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const copyLink = async () => {
    const url = `${window.location.origin}/post/${post._id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
  };

  const onDelete = async () => {
    setActionsOpen(false);

    const ok = window.confirm("Delete this post?");
    if (!ok) return;

    try {
      await deletePost(post._id);

      onPostDeleted?.(post._id);

      onCloseModal?.();
    } catch (e) {
      console.error(e);
      alert("Failed to delete post");
    }
  };

  return (
    <>
      <div className="h-[64px] px-4 flex items-center justify-between border-b border-gray-200">
        <Link to={`/profile/${username}`} className="flex items-center gap-3">
          <img
            src={avatar}
            alt=""
            className="w-8 h-8 rounded-full object-cover"
          />
          <div className="text-[14px] font-semibold">{username}</div>
        </Link>

        <div className="flex items-center gap-2">
          {!isAuthor && (
            <button
              onClick={onToggleFollow}
              disabled={busyFollow}
              className="text-[13px] font-semibold text-[#0095F6] hover:opacity-80 disabled:opacity-50">
              {post.isAuthorFollowedByUser ? "Following" : "Follow"}
            </button>
          )}

          {isAuthor && (
            <button
              type="button"
              onClick={() => setActionsOpen(true)}
              className="px-2 py-1 rounded-full hover:bg-black/5 text-xl leading-none"
              aria-label="More"
              title="More">
              ⋯
            </button>
          )}
        </div>
      </div>

      {/* Action sheet */}
      {actionsOpen && (
        <PostActionsSheet
          onClose={() => setActionsOpen(false)}
          onDelete={onDelete}
          onEdit={() => {
            setActionsOpen(false);
            setEditOpen(true);
          }}
          onCopyLink={async () => {
            await copyLink();
            setActionsOpen(false);
          }}
        />
      )}

      {/* Edit modal */}
      <PostEditModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        postId={post._id}
        initialCaption={post.content ?? ""}
        onSaved={(nextCaption) => {
          onPostEdited?.(post._id, nextCaption);

          setEditOpen(false);
        }}
      />
    </>
  );
}

function PostActionsSheet({
  onClose,
  onDelete,
  onEdit,
  onCopyLink,
}: {
  onClose: () => void;
  onDelete: () => void;
  onEdit: () => void;
  onCopyLink: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[2500] bg-black/40 flex items-center justify-center p-4"
      onMouseDown={onClose}
      role="dialog"
      aria-modal="true">
      <div
        className="w-full max-w-[420px] bg-white rounded-xl overflow-hidden shadow-lg"
        onMouseDown={(e) => e.stopPropagation()}>
        <button
          className="w-full py-3 text-sm font-semibold text-red-600 hover:bg-black/5 border-b border-[var(--color-separator)]"
          onClick={onDelete}>
          Delete
        </button>

        <button
          className="w-full py-3 text-sm hover:bg-black/5 border-b border-[var(--color-separator)]"
          onClick={onEdit}>
          Edit
        </button>

        <button
          className="w-full py-3 text-sm hover:bg-black/5 border-b border-[var(--color-separator)]"
          onClick={onCopyLink}>
          Copy link
        </button>

        <button
          className="w-full py-3 text-sm hover:bg-black/5"
          onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}
