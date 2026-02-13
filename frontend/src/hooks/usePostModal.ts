import { useEffect, useRef, useState } from "react";
import type { FeedPost, PostComment } from "../api/feedApi";
import {
  addComment,
  deleteComment,
  follow,
  getPostComments,
  likeComment,
  likePost,
  unfollow,
  unlikeComment,
  unlikePost,
} from "../api/feedApi";

 
export function timeAgo(dateStr?: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr).getTime();
  const now = Date.now();
  const sec = Math.max(1, Math.floor((now - d) / 1000));
  const mins = Math.floor(sec / 60);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  if (sec < 60) return `${sec}s`;
  if (mins < 60) return `${mins}m`;
  if (hours < 24) return `${hours}h`;
  return `${days}d`;
}

function normalizePost(p: FeedPost | null): FeedPost | null {
  if (!p) return null;

  const images =
    Array.isArray((p as any).images) && (p as any).images.length
      ? (p as any).images
      : p.image
        ? [p.image]
        : [];

  const image = p.image || images[0] || "";

  return {
    ...p,
    image,
    images,
  } as FeedPost;
}

export function usePostModal({
  open,
  post,
  onPostUpdated,
}: {
  open: boolean;
  post: FeedPost | null;
  onPostUpdated?: (p: FeedPost) => void;
}) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const commentsRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [local, setLocal] = useState<FeedPost | null>(normalizePost(post));
  const [comments, setComments] = useState<PostComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);

  const [commentText, setCommentText] = useState("");
  const [sending, setSending] = useState(false);

  const [busyLikePost, setBusyLikePost] = useState(false);
  const [busyFollow, setBusyFollow] = useState(false);

  const isAuthor = !!(local as any)?.isAuthor;

  useEffect(() => setLocal(normalizePost(post)), [post]);

  useEffect(() => {
    if (!open || !post?._id) return;

    setLoadingComments(true);
    getPostComments(post._id)
      .then((data) => setComments(data))
      .catch((e: any) => {
        console.error(
          "getPostComments failed:",
          e?.response?.status,
          e?.response?.data || e,
        );
      })
      .finally(() => setLoadingComments(false));
  }, [open, post?._id]);

  const pushUpdate = (next: FeedPost) => {
    const normalizedNext = normalizePost(next) as FeedPost;

    setLocal((prev) => {
      if (!prev) return normalizedNext;
      const merged = { ...prev, ...normalizedNext } as FeedPost;
      return normalizePost(merged) as FeedPost;
    });

    onPostUpdated?.(normalizedNext);
  };

  const likes = local?.like_count ?? 0;
  const commentCount = comments.length;

  const username = local?.author?.username || "username";
  const avatar =
    local?.author?.profile_image || "https://via.placeholder.com/40";

  // ---------------- TOGGLE LIKE POST ----------------
  const toggleLikePost = async () => {
    if (!local || busyLikePost) return;
    setBusyLikePost(true);

    const nextLiked = !local.isLikedByUser;

    const optimistic: FeedPost = {
      ...local,
      isLikedByUser: nextLiked,
      like_count: nextLiked ? likes + 1 : Math.max(0, likes - 1),
    };

    pushUpdate(optimistic);

    try {
      const r: any = nextLiked
        ? await likePost(local._id)
        : await unlikePost(local._id);
      if (r?.like_count != null)
        pushUpdate({ ...optimistic, like_count: r.like_count } as FeedPost);
    } catch (e: any) {
      console.error(
        "toggleLikePost failed:",
        e?.response?.status,
        e?.response?.data || e,
      );
      pushUpdate(local);
    } finally {
      setBusyLikePost(false);
    }
  };

  // ---------------- TOGGLE FOLLOW ----------------
  const toggleFollow = async () => {
    if (!local || busyFollow || isAuthor) return;
    setBusyFollow(true);

    const nextFollowed = !local.isAuthorFollowedByUser;

    const optimistic: FeedPost = {
      ...local,
      isAuthorFollowedByUser: nextFollowed,
    };

    pushUpdate(optimistic);

    try {
      if (nextFollowed) await follow(username);
      else await unfollow(username);
    } catch (e: any) {
      console.error(
        "toggleFollow failed:",
        e?.response?.status,
        e?.response?.data || e,
      );
      pushUpdate(local);
    } finally {
      setBusyFollow(false);
    }
  };

  // ---------------- SUBMIT COMMENT ----------------
  const submitComment = async () => {
    if (!local) return;

    const v = commentText.trim();
    console.log("COMMENT TEXT:", v);
    if (!v || sending) return;

    setSending(true);
    try {
      const created = await addComment(local._id, v);

      setComments((prev) => [created, ...prev]);
      setCommentText("");

      pushUpdate({
        ...local,
        comment_count: (local.comment_count ?? commentCount) + 1,
      } as FeedPost);

      setTimeout(() => {
        commentsRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      }, 50);
    } catch (e: any) {
      console.error(
        "addComment failed:",
        e?.response?.status,
        e?.response?.data || e,
      );
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  // ---------------- TOGGLE LIKE ONE COMMENT ----------------
  const toggleLikeOneComment = async (c: PostComment) => {
    const nextLiked = !c.isLikedByUser;

    setComments((prev) =>
      prev.map((x) =>
        x._id === c._id
          ? {
              ...x,
              isLikedByUser: nextLiked,
              like_count: nextLiked
                ? (x.like_count ?? 0) + 1
                : Math.max(0, (x.like_count ?? 0) - 1),
            }
          : x,
      ),
    );

    try {
      const r: any = nextLiked
        ? await likeComment(c._id)
        : await unlikeComment(c._id);
      if (r?.like_count != null) {
        setComments((prev) =>
          prev.map((x) =>
            x._id === c._id ? { ...x, like_count: r.like_count } : x,
          ),
        );
      }
    } catch (e: any) {
      console.error(
        "toggleLikeOneComment failed:",
        e?.response?.status,
        e?.response?.data || e,
      );
      setComments((prev) => prev.map((x) => (x._id === c._id ? c : x)));
    }
  };

  // ---------------- REMOVE COMMENT ----------------
  const removeComment = async (c: PostComment) => {
    if (!c.isAuthor) return;

    try {
      await deleteComment(c._id);
      setComments((prev) => prev.filter((x) => x._id !== c._id));

      if (!local) return;

      pushUpdate({
        ...local,
        comment_count: Math.max(0, (local.comment_count ?? commentCount) - 1),
      } as FeedPost);
    } catch (e: any) {
      console.error(
        "deleteComment failed:",
        e?.response?.status,
        e?.response?.data || e,
      );
    }
  };

  const appendEmoji = (emoji: string) => {
    setCommentText((prev) => prev + emoji);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  return {
    overlayRef,
    commentsRef,
    inputRef,

    local,
    setLocal,

    comments,
    loadingComments,

    commentText,
    setCommentText,
    sending,

    likes,
    commentCount,

    username,
    avatar,

    isAuthor,
    busyFollow,

    toggleLikePost,
    toggleFollow,

    submitComment,
    toggleLikeOneComment,
    removeComment,

    appendEmoji,
    pushUpdate,
  };
}
