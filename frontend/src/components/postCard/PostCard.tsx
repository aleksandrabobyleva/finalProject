import React from "react";
import PostHeader from "./PostHeader";
import PostContent from "./PostContent";
import PostFooter from "./PostFooter";
import type { FeedPost } from "../../api/feedApi";

type Props = {
  post: FeedPost;
  onOpenPost: () => void;
  onPostUpdated?: (next: FeedPost) => void;
};

export default function PostCard({ post, onOpenPost, onPostUpdated }: Props) {
  return (
    <article className="w-full border-b border-[var(--color-separator)] py-6">
      <PostHeader
        postId={post._id}
        author={post.author}
        createdAt={post.created_at}
        isAuthor={!!(post as any).isAuthor}
        isAuthorFollowedByUser={!!post.isAuthorFollowedByUser}
        onPostUpdated={onPostUpdated}
      />

      <PostContent image={post.image} onOpen={onOpenPost} />

      <PostFooter
        postId={post._id}
        username={post.author?.username || "user"}
        caption={post.content}
        initialLiked={!!post.isLikedByUser}
        initialLikeCount={post.like_count ?? 0}
        initialCommentCount={(post as any).comment_count ?? 0}
        onOpenComments={onOpenPost}
      />
    </article>
  );
}
