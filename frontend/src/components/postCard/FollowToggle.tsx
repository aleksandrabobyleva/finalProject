import React, { useState } from "react";
import { follow, unfollow } from "../../api/feedApi";

export default function FollowToggle({
  username,
  initialFollowing,
  onChange,
}: {
  username: string;
  initialFollowing: boolean;
  onChange?: (next: boolean) => void;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (!username || loading) return;
    setLoading(true);

    const next = !following;
    setFollowing(next);
    onChange?.(next);

    try {
      if (next) await follow(username);
      else await unfollow(username);
    } catch (e) {
      console.error(e);

      setFollowing(!next);
      onChange?.(!next);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className="font-semibold text-[12px] text-[#0095F6] disabled:opacity-50">
      {following ? "following" : "follow"}
    </button>
  );
}
