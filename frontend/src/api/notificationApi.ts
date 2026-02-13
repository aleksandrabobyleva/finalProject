import API from "./userApi";

export type NotificationDTO = {
  _id: string;
  type:
    | "liked your post"
    | "liked your comment"
    | "commented on your post"
    | "started following you";
  created_at: string;

  sender: {
    username: string;
    profile_image?: string;
  };

  post?: { image?: string };
  comment?: { post?: { image?: string } };
};

export async function getNotifications() {
  const { data } = await API.get<NotificationDTO[]>("/notifications");
  return data;
}

export async function removeNotification(notificationId: string) {
  const { data } = await API.delete(`/notifications/${notificationId}`);
  return data;
}

export async function clearNotifications() {
  const { data } = await API.delete("/notifications/delete/all");
  return data;
}

export async function markAllNotificationsRead() {
  const { data } = await API.post("/notifications/mark-read");
  return data;
}