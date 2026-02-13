import React, { useEffect } from "react";
import { X } from "lucide-react";

import type { FeedPost } from "../../api/feedApi";
import { usePostModal } from "../../hooks/usePostModal";

import PostModalHeader from "./PostModalHeader";
import PostModalComments from "./PostModalComments";
import PostModalActions from "./PostModalActions";
import PostModalComposer from "./PostModalComposer";
import PostModalCarousel from "./PostModalCarousel";

export default function PostModal({
  open,
  post,
  onClose,
  onPostEdited,
  onPostDeleted,
}: {
  open: boolean;
  post: FeedPost | null;
  onClose: () => void;

  
  onPostEdited?: (postId: string, nextCaption: string) => void;
  onPostDeleted?: (postId: string) => void;
}) {
  
  const m = usePostModal({ open, post });

  // esc + scroll lock
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open || !m.local) return null;

  return (
    <div
      ref={m.overlayRef}
      className="fixed inset-0 z-[200] bg-black/60 flex items-center justify-center px-4"
      onMouseDown={(e) => {
        if (e.target === m.overlayRef.current) onClose();
      }}
    >
      <button
        onClick={onClose}
        className="fixed top-6 right-6 text-white/90 hover:text-white transition"
        aria-label="Close"
      >
        <X size={28} />
      </button>

      <div className="w-full max-w-[1120px] h-[82vh] bg-white rounded-xl overflow-hidden shadow-2xl flex">
        <div className="flex-1 bg-black flex items-center justify-center">
          <PostModalCarousel image={m.local.image} images={m.local.images} />
        </div>

        <div className="w-[440px] flex flex-col">
          <PostModalHeader
            post={m.local}
            username={m.username}
            avatar={m.avatar}
            isAuthor={m.isAuthor}
            busyFollow={m.busyFollow}
            onToggleFollow={m.toggleFollow}
            onCloseModal={onClose}

           
            onPostEdited={onPostEdited}
            onPostDeleted={(postId) => {
              onPostDeleted?.(postId);
              onClose(); // 
            }}
          />

          <PostModalComments
            post={m.local}
            username={m.username}
            avatar={m.avatar}
            loading={m.loadingComments}
            comments={m.comments}
            onLikeComment={m.toggleLikeOneComment}
            onDeleteComment={m.removeComment}
          />

          <PostModalActions
            post={m.local}
            likes={m.likes}
            onLike={m.toggleLikePost}
            onFocusComment={() => m.inputRef.current?.focus()}
          />

          <PostModalComposer
            value={m.commentText}
            onChange={m.setCommentText}
            sending={m.sending}
            onSubmit={m.submitComment}
            onPickEmoji={m.appendEmoji}
            inputRef={m.inputRef}
          />
        </div>
      </div>
    </div>
  );
}