import React, { useState } from "react";
import { Link } from "react-router-dom";
import { follow, unfollow, type FeedPost } from "../../api/feedApi";

function timeAgo(dateStr?: string) {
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

export default function PostHeader({
  postId,
  author,
  createdAt,
  isAuthor,
  isAuthorFollowedByUser,
  onPostUpdated,
}: {
  postId: string;
  author?: { username: string; profile_image?: string };
  createdAt?: string;
  isAuthor: boolean;
  isAuthorFollowedByUser: boolean;
  onPostUpdated?: (next: FeedPost) => void;
}) {
  const username = author?.username || "user";
  const [following, setFollowing] = useState(isAuthorFollowedByUser);
  const [busy, setBusy] = useState(false);

  const toggleFollow = async () => {
    if (busy) return;
    setBusy(true);

    const next = !following;
    setFollowing(next);

    try {
      if (next) await follow(username);
      else await unfollow(username);
    } catch (e) {
      console.error(e);
      setFollowing(!next);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex justify-between items-center w-full mb-5">
      <div className="flex gap-2 items-center">
        <Link to={`/profile/${username}`} className="flex items-center gap-2">
          <img
            src={author?.profile_image || "https://via.placeholder.com/32"}
            alt="Profile"
            className="w-[32px] h-[32px] rounded-full object-cover"
          />
          <span className="font-semibold text-black text-[12px]">
            {username}
          </span>
        </Link>

        <span className="text-[var(--color-secondary-text)]">•</span>
        <span className="text-[var(--color-secondary-text)] text-[12px]">
          {timeAgo(createdAt)}
        </span>
      </div>

      {!isAuthor && (
        <button
          onClick={toggleFollow}
          disabled={busy}
          className="text-[12px] font-semibold text-[var(--color-primary-button)] hover:opacity-80 disabled:opacity-50">
          {following ? "Following" : "Follow"}
        </button>
      )}
    </div>
  );
}
