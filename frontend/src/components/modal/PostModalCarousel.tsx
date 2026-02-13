import React, { useEffect, useMemo, useState } from "react";

function ArrowBtn({
  dir,
  onClick,
}: {
  dir: "left" | "right";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "left" ? "Previous photo" : "Next photo"}
      className={`absolute top-1/2 -translate-y-1/2 z-10
        w-8 h-8 rounded-full
        bg-white/95 hover:bg-white
        shadow-[0_2px_10px_rgba(0,0,0,0.25)]
        flex items-center justify-center
        text-black/70 hover:text-black/90
        ${dir === "left" ? "left-4" : "right-4"}`}>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        {dir === "left" ? (
          <path
            d="M14.5 5.5 8.5 12l6 6.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M9.5 5.5 15.5 12l-6 6.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </button>
  );
}

export default function PostModalCarousel({
  image,
  images,
}: {
  image?: string;
  images?: string[];
}) {
  const list = useMemo(() => {
    const arr = Array.isArray(images) && images.length ? images : [];
    if (arr.length) return arr;
    if (image) return [image];
    return [];
  }, [image, images]);

  const [idx, setIdx] = useState(0);

  useEffect(() => setIdx(0), [list.length]);

  if (!list.length) return null;

  const isFirst = idx === 0;
  const isLast = idx === list.length - 1;

  const prev = () => !isFirst && setIdx((p) => p - 1);
  const next = () => !isLast && setIdx((p) => p + 1);

  return (
    <div className="w-full h-full relative flex items-center justify-center overflow-hidden bg-black">
      <img
        src={list[idx]}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-contain"
      />

      {list.length > 1 && !isFirst && <ArrowBtn dir="left" onClick={prev} />}
      {list.length > 1 && !isLast && <ArrowBtn dir="right" onClick={next} />}

      {list.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
          {list.map((_, i) => (
            <div
              key={i}
              className={`w-1.5 h-1.5 rounded-full ${
                i === idx ? "bg-white" : "bg-white/40"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
