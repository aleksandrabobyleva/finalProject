import React from "react";

function MultiPhotoIconIG() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="white"
        d="M16.5 2.75H8.25A3.5 3.5 0 0 0 4.75 6.25v8.25A3.5 3.5 0 0 0 8.25 18h8.25A3.5 3.5 0 0 0 20 14.5V6.25a3.5 3.5 0 0 0-3.5-3.5Zm1.75 11.75A1.75 1.75 0 0 1 16.5 16.25H8.25A1.75 1.75 0 0 1 6.5 14.5V6.25c0-.966.784-1.75 1.75-1.75h8.25c.966 0 1.75.784 1.75 1.75v8.25Z"
      />
      <path
        fill="white"
        opacity="0.9"
        d="M6 21.25h8.25A3.5 3.5 0 0 0 17.75 17.75v-.5H16v.5c0 .966-.784 1.75-1.75 1.75H6a1.75 1.75 0 0 1-1.75-1.75V9.5H2.5v8.25A3.5 3.5 0 0 0 6 21.25Z"
      />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="white"
        d="M12 21s-7.2-4.35-9.6-9.15C.6 8.25 2.55 5.5 5.6 5.5c1.7 0 3.1.85 4 2.05.9-1.2 2.3-2.05 4-2.05 3.05 0 5 2.75 3.2 6.35C19.2 16.65 12 21 12 21z"
      />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="white"
        d="M20 15.5a4 4 0 0 1-4 4H9l-4 3v-3.5a4 4 0 0 1-2-3.5V8.5a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v7z"
      />
    </svg>
  );
}

export default function PostTile({
  image,
  likeCount = 0,
  commentsCount = 0,
  mediaCount = 1,
  onClick,
  className = "",
  style,
}: {
  image: string;
  likeCount?: number;
  commentsCount?: number;
  mediaCount?: number;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={style}
      className={`group relative w-full h-full overflow-hidden bg-black ${className}`}
      aria-label="Open post">
      <img
        src={image}
        alt=""
        draggable={false}
        className="
          absolute inset-0 w-full h-full
          object-cover
          transition-transform duration-300
          group-hover:scale-[1.03]
        "
      />

      {Number(mediaCount) > 1 && (
        <div className="absolute top-2 right-2 z-10 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]">
          <MultiPhotoIconIG />
        </div>
      )}

      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
        <div className="flex items-center gap-8 text-white font-semibold">
          <div className="flex items-center gap-2">
            <HeartIcon />
            <span>{likeCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <CommentIcon />
            <span>{commentsCount}</span>
          </div>
        </div>
      </div>
    </button>
  );
}
