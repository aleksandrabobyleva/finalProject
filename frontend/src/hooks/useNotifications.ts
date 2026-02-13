import { useCallback, useEffect, useMemo, useState } from "react";
import {
  clearNotifications,
  getNotifications,
  removeNotification,
  type NotificationDTO,
} from "../api/notificationApi";

export type NotificationTypeUI = "follow" | "like" | "comment";

export type NotificationItemUI = {
  id: string;
  type: NotificationTypeUI;

  user: {
    username: string;
    avatar: string;
  };

  text: string;
  time: string;

  // превью поста справа  
  postImage?: string;
};

// время как IG: 2m / 3h / 5d
function formatTime(createdAt: string) {
  const diffMs = Date.now() - new Date(createdAt).getTime();
  const minutes = Math.max(0, Math.floor(diffMs / 60000));

  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  return `${weeks}w`;
}

function mapDtoToUi(n: NotificationDTO): NotificationItemUI {
  const sender = n.sender;

  const type: NotificationTypeUI =
    n.type === "started following you"
      ? "follow"
      : n.type === "commented on your post"
      ? "comment"
      : "like";

  const text =
    n.type === "started following you"
      ? "started following you."
      : n.type === "commented on your post"
      ? "commented on your post."
      : n.type === "liked your post"
      ? "liked your post."
      : "liked your comment.";

  const postImage = n.post?.image || n.comment?.post?.image;

  return {
    id: n._id,
    type,
    user: {
      username: sender?.username ?? "unknown",
      avatar: sender?.profile_image ?? "",
    },
    text,
    time: formatTime(n.created_at),
    postImage,
  };
}

export function useNotifications() {
  const [items, setItems] = useState<NotificationItemUI[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getNotifications();
      setItems(data.map(mapDtoToUi));
    } catch (e: any) {
      console.error("getNotifications error:", e);
      setError(e?.response?.data?.message || e?.message || "Error");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const removeOne = useCallback(async (id: string) => {
    // optimistic
    setItems((prev) => prev.filter((x) => x.id !== id));

    try {
      await removeNotification(id);
    } catch (e) {
      console.error("removeNotification error:", e);
       
      await load();
    }
  }, [load]);

  const clearAll = useCallback(async () => {
    const backup = items;
    setItems([]);

    try {
      await clearNotifications();
    } catch (e) {
      console.error("clearNotifications error:", e);
      setItems(backup);
    }
  }, [items]);

   
  const grouped = useMemo(() => {
    const New = items.filter((n) => n.type === "follow");
    const Today = items.filter((n) => n.type !== "follow");
    return { New, Today };
  }, [items]);

  return {
    loading,
    error,
    items,
    grouped,
    reload: load,
    removeOne,
    clearAll,
  };
}