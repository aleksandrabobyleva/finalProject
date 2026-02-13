import React from "react";
import { X } from "lucide-react";

import UserIcon from "../../images/menu/profile.png";
import { useNotifications } from "../../hooks/useNotifications";

type Props = {
  onClose: () => void;
};

export default function NotificationsPanel({ onClose }: Props) {
  const { loading, error, grouped, clearAll, removeOne } = useNotifications();

  const hasNotifications = grouped.New.length > 0 || grouped.Today.length > 0;

  return (
    <div className="fixed top-0 left-0 z-[100] flex h-screen w-full">
      <div className="w-[440px] border-r border-[var(--color-border-light)] bg-white shadow-lg overflow-y-auto">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 flex items-center justify-between sticky top-0 bg-white">
          <h2
            className="font-instagram font-bold"
            style={{ fontSize: "28px", lineHeight: "34px" }}>
            Notifications
          </h2>

          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-[var(--color-bg-hover)] transition">
            <X size={22} />
          </button>
        </div>

        {/* Loading / Error */}
        {loading && (
          <div className="px-6 pb-6 text-sm text-[var(--color-secondary-text)]">
            Loading...
          </div>
        )}

        {!loading && error && (
          <div className="px-6 pb-6 text-sm text-red-500">{error}</div>
        )}

        {/* Empty state + recommendations */}
        {!loading && !error && !hasNotifications && (
          <div className="px-6 pb-6">
            <div className="mt-6 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full border border-[var(--color-border-light)] flex items-center justify-center">
                <span style={{ fontSize: 26 }}>♡</span>
              </div>

              <div className="mt-4 font-semibold">Activity On Your Posts</div>

              <div className="mt-1 text-sm text-[var(--color-secondary-text)] max-w-[320px]">
                When someone likes or comments on one of your posts, you'll see
                it here.
              </div>
            </div>
          </div>
        )}

        {/* List */}
        {!loading && !error && hasNotifications && (
          <div className="px-6 pb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-semibold text-[var(--color-secondary-text)]">
                Activity
              </div>

              <button
                onClick={clearAll}
                className="text-xs font-semibold text-[var(--color-primary-button)] hover:opacity-80">
                Clear all
              </button>
            </div>

            {/* New (follow) */}
            {grouped.New.length > 0 && (
              <>
                <div className="font-semibold mt-2 mb-3">New</div>

                <div className="flex flex-col gap-4">
                  {grouped.New.map((n) => (
                    <div
                      key={n.id}
                      className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={n.user.avatar || UserIcon}
                          alt={n.user.username}
                          className="w-11 h-11 rounded-full object-cover"
                        />

                        <div className="text-sm leading-snug">
                          <span className="font-semibold">
                            {n.user.username}
                          </span>{" "}
                          {n.text}{" "}
                          <span className="text-[var(--color-secondary-text)]">
                            {n.time}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button className="px-4 h-8 rounded-lg bg-[var(--color-bg-search)] text-sm font-semibold">
                          Following
                        </button>

                        <button
                          onClick={() => removeOne(n.id)}
                          className="p-1 rounded-full hover:bg-[var(--color-bg-hover)]"
                          title="Remove">
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="my-6 border-t border-[var(--color-border-light)]" />
              </>
            )}

            {/* Today (like/comment) */}
            {grouped.Today.length > 0 && (
              <>
                <div className="font-semibold mt-2 mb-3">Today</div>

                <div className="flex flex-col gap-4">
                  {grouped.Today.map((n) => (
                    <div
                      key={n.id}
                      className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <img
                          src={n.user.avatar || UserIcon}
                          alt={n.user.username}
                          className="w-11 h-11 rounded-full object-cover"
                        />

                        <div className="text-sm leading-snug">
                          <span className="font-semibold">
                            {n.user.username}
                          </span>{" "}
                          {n.text}{" "}
                          <span className="text-[var(--color-secondary-text)]">
                            {n.time}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {n.postImage ? (
                          <img
                            src={n.postImage}
                            alt=""
                            className="w-11 h-11 rounded object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded bg-[var(--color-bg-search)] shrink-0" />
                        )}

                        <button
                          onClick={() => removeOne(n.id)}
                          className="p-1 rounded-full hover:bg-[var(--color-bg-hover)]"
                          title="Remove">
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <div className="flex-1" onClick={onClose} />
    </div>
  );
}
