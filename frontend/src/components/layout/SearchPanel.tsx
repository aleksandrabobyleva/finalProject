import React from "react";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import UserIcon from "../../images/menu/profile.png";
import { useUserSearch } from "../../hooks/useUserSearch";

type Props = {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  onClose: () => void;
};

export default function SearchPanel({
  searchQuery,
  setSearchQuery,
  onClose,
}: Props) {
  const navigate = useNavigate();

  const { recent, results, loading, onPickUser, onClearAll } =
    useUserSearch(searchQuery);

  const isTyping = searchQuery.trim().length > 0;

  const goToProfile = async (username: string) => {
    await onPickUser(username);
    setSearchQuery("");
    onClose();
    navigate(`/profile/${username}`);
  };

  return (
    <div className="fixed top-0 left-0 z-[100] flex h-screen w-full">
      <div className="w-[440px] border-r border-[var(--color-border-light)] p-6 flex flex-col bg-white shadow-lg">
        <div className="flex items-center justify-between">
          <h2
            className="font-instagram font-bold"
            style={{ fontSize: "28px", lineHeight: "34px" }}>
            Search
          </h2>

          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-[var(--color-bg-hover)] transition">
            <X size={22} />
          </button>
        </div>

        <input
          autoFocus
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search"
          className="mt-4 w-full rounded-[50px] px-4 py-3 bg-[var(--color-bg-search)] text-sm outline-none
          focus:ring-1 focus:ring-[var(--color-primary-button)] transition"
        />

        {/* Header */}
        <div className="flex justify-between items-center mt-6 mb-4">
          <span className="font-semibold text-sm">
            {isTyping ? "Results" : "Recent"}
          </span>

          {!isTyping && (
            <button
              onClick={onClearAll}
              className="font-semibold text-[var(--color-primary-button)] text-sm hover:opacity-80">
              Clear all
            </button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          {isTyping ? (
            loading ? (
              <div className="text-sm text-[var(--color-secondary-text)]">
                Searching...
              </div>
            ) : results.length === 0 ? (
              <div className="text-sm text-[var(--color-secondary-text)]">
                No results.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {results.map((u) => (
                  <button
                    key={u._id}
                    onClick={() => goToProfile(u.username)}
                    className="flex items-center gap-3 hover:bg-[var(--color-bg-hover)] rounded-lg px-2 py-2 text-left">
                    <img
                      src={u.profile_image || UserIcon}
                      alt={u.username}
                      className="w-10 h-10 rounded-full object-cover"
                    />

                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-[var(--color-primary-text)]">
                        {u.username}
                      </span>
                      <span className="text-xs text-[var(--color-secondary-text)]">
                        Suggested
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )
          ) : recent.length === 0 ? (
            <div className="text-sm text-[var(--color-secondary-text)]">
              No recent searches.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {recent.map((u: any, idx: number) => (
                <button
                  key={u._id || u.username || idx}
                  onClick={() => goToProfile(u.username)}
                  className="flex items-center gap-3 hover:bg-[var(--color-bg-hover)] rounded-lg px-2 py-2 text-left">
                  <img
                    src={u.profile_image || UserIcon}
                    alt={u.username}
                    className="w-10 h-10 rounded-full object-cover"
                  />

                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-[var(--color-primary-text)]">
                      {u.username}
                    </span>
                    <span className="text-xs text-[var(--color-secondary-text)]">
                      Recent
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* click outside */}
      <div className="flex-1" onClick={onClose} />
    </div>
  );
}
