import API from "./userApi";

export type ExplorePost = {
  _id: string;
  image: string;
  like_count: number;
  commentsCount: number;
  media_count?: number;
};

export type ExploreResponse = {
  items: ExplorePost[];
  hasMore: boolean;
};

export type Post = {
  _id: string;
  content: string;

  image?: string;
  images?: string[];

  like_count?: number;
  created_at?: string;

  author?: {
    _id: string;
    username: string;
    profile_image?: string;
  };

  isAuthor?: boolean;
  isLikedByUser?: boolean;
  isAuthorFollowedByUser?: boolean;
  comment_count?: number;
};

export async function getExplorePosts(params: {
  limit?: number;
  exclude?: string[];
}): Promise<ExploreResponse> {
  const res = await API.post("/posts/explore", {
    limit: params.limit ?? 30,
    exclude: params.exclude ?? [],
  });

  return res.data as ExploreResponse;
}

export async function getPostById(postId: string): Promise<Post> {
  const res = await API.get(`/posts/${postId}`);
  return res.data as Post;
}

export async function createPost(payload: {
  content: string;
  images: File[];
}): Promise<{ message: string; post: Post }> {
  const form = new FormData();
  form.append("content", payload.content);

  payload.images.forEach((file) => {
    form.append("images", file);
  });

  const res = await API.post("/posts/create", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data as { message: string; post: Post };
}

export async function updatePost(
  postId: string,
  data: { content: string },
): Promise<Post> {
  const res = await API.patch(`/posts/${postId}`, data);

  return (res.data?.post ?? res.data) as Post;
}

export async function deletePost(
  postId: string,
): Promise<{ message?: string }> {
  const res = await API.delete(`/posts/${postId}`);
  return res.data as { message?: string };
}
