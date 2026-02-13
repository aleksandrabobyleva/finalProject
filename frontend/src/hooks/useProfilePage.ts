import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  followUser,
  getProfile,
  getUserPosts,
  unfollowUser,
  type ProfilePostTile,
  type ProfileUser,
} from "../api/profileApi";
import { getPostById } from "../api/postsApi";

type ModalPost = {
  _id: string;
  content?: string;
  image?: string;
  images?: string[];
  like_count?: number;
  comment_count?: number;
  author?: any;
  [key: string]: any;
};

export function useProfilePage(username?: string) {
  const location = useLocation();

  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [posts, setPosts] = useState<ProfilePostTile[]>([]);
  const [loading, setLoading] = useState(true);

  // modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalPost, setModalPost] = useState<ModalPost | null>(null);

  const aliveRef = useRef(true);
  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    if (!username) return;

    setLoading(true);

    try {
      const [p, userPosts] = await Promise.all([
        getProfile(username),
        getUserPosts(username),
      ]);

      if (!aliveRef.current) return;

      setProfile(p);
      setPosts(userPosts);
    } catch (e) {
      console.error("Profile load error:", e);
      if (!aliveRef.current) return;

      setProfile(null);
      setPosts([]);
    } finally {
      if (!aliveRef.current) return;
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    load();
  }, [load, location.search]);

  // ---------------- FOLLOW / UNFOLLOW ----------------
  const onFollowToggle = useCallback(async () => {
    if (!profile) return;
    if (profile.isOwner) return;

    const next = !profile.isFollowedByOwner;

    // optimistic update
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            isFollowedByOwner: next,
            followers_count: prev.followers_count + (next ? 1 : -1),
          }
        : prev,
    );

    try {
      if (next) await followUser(profile.username);
      else await unfollowUser(profile.username);
    } catch (e) {
      console.error("Follow toggle error:", e);
      load(); // rollback
    }
  }, [profile, load]);

  // ---------------- OPEN / CLOSE MODAL ----------------
  const openPost = useCallback(async (postId: string) => {
    setIsModalOpen(true);
    setModalPost(null);

    try {
      const data = await getPostById(postId);
      if (!aliveRef.current) return;
      setModalPost(data);
    } catch (e) {
      console.error("Open post error:", e);
      if (!aliveRef.current) return;
      setIsModalOpen(false);
      setModalPost(null);
    }
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setModalPost(null);
  }, []);

  const applyPostEdit = useCallback((postId: string, nextCaption: string) => {
    const next = nextCaption.trim();

    setModalPost((prev) =>
      prev && prev._id === postId ? { ...prev, content: next } : prev,
    );

    setPosts((prev) =>
      prev.map((p: any) => (p._id === postId ? { ...p, content: next } : p)),
    );
  }, []);

  const applyPostDelete = useCallback((postId: string) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));

    setModalPost((prev) => (prev && prev._id === postId ? null : prev));
    setIsModalOpen(false);

    setProfile((prev) =>
      prev ? { ...prev, post_count: Math.max(0, prev.post_count - 1) } : prev,
    );
  }, []);

  return {
    profile,
    posts,
    loading,
    reload: load,
    onFollowToggle,

    isModalOpen,
    modalPost,
    openPost,
    closeModal,

    applyPostEdit,
    applyPostDelete,
  };
}
