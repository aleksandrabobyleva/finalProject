import React, { useEffect, useRef, useState } from "react";

type Props = {
  isAuthor: boolean;
  onDelete?: () => void;
  onEdit?: () => void;
  onGoToPost?: () => void;
  onCopyLink?: () => void;
};

export default function PostActionsMenu({
  isAuthor,
  onDelete,
  onEdit,
  onGoToPost,
  onCopyLink,
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-xl leading-none"
        onClick={() => setOpen((v) => !v)}>
        ⋯
      </button>

      {open && (
        <div className="absolute right-0 top-9 w-[220px] bg-white border border-[var(--color-separator)] rounded-xl shadow-lg overflow-hidden z-50">
          {isAuthor && (
            <>
              <button
                className="w-full text-left px-4 py-3 text-sm hover:bg-black/5 text-red-600"
                onClick={() => {
                  setOpen(false);
                  onDelete?.();
                }}>
                Delete
              </button>

              <button
                className="w-full text-left px-4 py-3 text-sm hover:bg-black/5"
                onClick={() => {
                  setOpen(false);
                  onEdit?.();
                }}>
                Edit
              </button>

              <div className="h-px bg-[var(--color-separator)]" />
            </>
          )}

          <button
            className="w-full text-left px-4 py-3 text-sm hover:bg-black/5"
            onClick={() => {
              setOpen(false);
              onGoToPost?.();
            }}>
            Go to post
          </button>

          <button
            className="w-full text-left px-4 py-3 text-sm hover:bg-black/5"
            onClick={() => {
              setOpen(false);
              onCopyLink?.();
            }}>
            Copy link
          </button>

          <div className="h-px bg-[var(--color-separator)]" />

          <button
            className="w-full text-left px-4 py-3 text-sm hover:bg-black/5"
            onClick={() => setOpen(false)}>
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}