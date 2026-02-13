import API from "./userApi";

export type ProfileUser = {
  _id: string;
  username: string;
  full_name: string;
  bio: string;
  bio_website: string;
  profile_image: string;

  isOwner: boolean;
  isFollowedByOwner: boolean;

  post_count: number;
  followers_count: number;
  followings_count: number;
};

export type ProfilePostTile = {
  _id: string;
  image: string;
  like_count?: number;
  commentsCount?: number;
  media_count?: number;
};

export async function getProfile(username: string): Promise<ProfileUser> {
  const res = await API.get(`/user/${username}`);
  return res.data;
}

export async function getMyProfile() {
  const res = await API.get(`/user/get/me`);
  return res.data;
}

export async function getUserPosts(
  username: string,
): Promise<ProfilePostTile[]> {
  const res = await API.get(`/posts/get/${username}`);
  return res.data;
}

export async function followUser(username: string) {
  const res = await API.post(`/user/follow/${username}`);
  return res.data;
}

export async function unfollowUser(username: string) {
  const res = await API.delete(`/user/unfollow/${username}`);
  return res.data;
}

export async function getPostById(postId: string) {
  const res = await API.get(`/posts/${postId}`);
  return res.data;
}

export type UpdateProfilePayload = {
  username: string;
  newUsername?: string;
  website?: string;
  bio?: string;
  photo?: File | null;
};

export async function updateProfile(payload: UpdateProfilePayload) {
  const form = new FormData();

  if (payload.newUsername !== undefined) {
    form.append("newUsername", payload.newUsername);
  }
  if (payload.website !== undefined) {
    form.append("website", payload.website);
  }
  if (payload.bio !== undefined) {
    form.append("bio", payload.bio);
  }

  if (payload.photo) {
    form.append("image", payload.photo);
  }

  const res = await API.post(`/user/${payload.username}/edit`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data;
}
