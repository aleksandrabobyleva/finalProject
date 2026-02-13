import API from "./userApi";

export type FeedPost = {
  _id: string;
  image: string;
  images?: string[];
  content: string;
  created_at: string;
  like_count: number;

  author?: {
    username: string;
    profile_image?: string;
  };

  isLikedByUser?: boolean;
  isAuthorFollowedByUser?: boolean;
  comment_count?: number;
};

export type PostComment = {
  _id: string;

  content?: string;

  content_comment?: string;

  created_at: string;
  like_count: number;
  isLikedByUser?: boolean;
  isAuthor?: boolean;
  author: {
    _id: string;
    username: string;
    profile_image?: string;
  };
};

function normalizeComment(c: PostComment): PostComment {
  return {
    ...c,
    content: c.content ?? c.content_comment ?? "",
  };
}

// FEED
export async function getFeed(page: number) {
  const res = await API.get(`/posts/get/feed?page=${page}`);
  return res.data as { items: FeedPost[]; hasMore: boolean; page: number };
}

// POST DETAILS for modal
export async function getPostById(postId: string) {
  const res = await API.get(`/posts/${postId}`);
  return res.data as FeedPost;
}

// COMMENTS
export async function getPostComments(postId: string) {
  const res = await API.get(`/posts/get/${postId}/comments`);
  const items = res.data as PostComment[];
  return items.map(normalizeComment);
}

export async function addComment(postId: string, text: string) {
  const payload = { content: text };

  const res = await API.post(`/comments/add/${postId}`, payload);

  return res.data as PostComment;
}

// LIKE POST
export async function likePost(postId: string) {
  const res = await API.post(`/posts/like/${postId}`);
  return res.data;
}

export async function unlikePost(postId: string) {
  const res = await API.delete(`/posts/unlike/${postId}`);
  return res.data;
}

// LIKE COMMENT
export async function likeComment(commentId: string) {
  const res = await API.post(`/comments/like/${commentId}`);
  return res.data;
}

export async function unlikeComment(commentId: string) {
  const res = await API.delete(`/comments/unlike/${commentId}`);
  return res.data;
}

export async function deleteComment(commentId: string) {
  const res = await API.delete(`/comments/${commentId}`);
  return res.data;
}

// FOLLOW
export async function follow(username: string) {
  const res = await API.post(`/user/follow/${username}`);
  return res.data;
}

export async function unfollow(username: string) {
  const res = await API.delete(`/user/unfollow/${username}`);
  return res.data;
}
