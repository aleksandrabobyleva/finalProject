import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { updatePost } from "../../api/postsApi";

type Props = {
  open: boolean;
  onClose: () => void;
  postId: string;
  initialCaption: string;
  onSaved: (nextCaption: string) => void;
};

export default function PostEditModal({
  open,
  onClose,
  postId,
  initialCaption,
  onSaved,
}: Props) {
  const [caption, setCaption] = useState(initialCaption);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setCaption(initialCaption || "");
      setError("");
      setLoading(false);
    }
  }, [open, initialCaption]);

  const close = () => {
    if (loading) return;
    onClose();
  };

  const onSubmit = async () => {
    setError("");
    const next = caption.trim();
    if (!next) return setError("Caption can't be empty.");

    setLoading(true);
    try {
      const res = await updatePost(postId, { content: next });
      console.log("updatePost response:", res);

      onSaved(next);
      onClose();
    } catch (e: any) {
      console.log("updatePost error:", e);

      const status = e?.response?.status;
      const data = e?.response?.data;

      setError(
        `Update failed${status ? ` (${status})` : ""}: ${
          data?.message ||
          data?.error ||
          JSON.stringify(data) ||
          e?.message ||
          "Unknown error"
        }`,
      );
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[2100] bg-black/50 flex items-center justify-center p-4"
      onMouseDown={close}
      role="dialog"
      aria-modal="true">
      <div
        className="w-full max-w-[520px] bg-white rounded-2xl overflow-hidden"
        onMouseDown={(e) => e.stopPropagation()}>
        <div className="h-12 border-b border-[var(--color-separator)] flex items-center justify-center relative">
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 text-black/70 hover:text-black disabled:opacity-50"
            onClick={close}
            disabled={loading}
            aria-label="Close">
            <X size={20} />
          </button>

          <div className="font-semibold">Edit post</div>

          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#0095F6] hover:opacity-70 disabled:opacity-40"
            onClick={onSubmit}
            disabled={loading}>
            {loading ? "Saving..." : "Done"}
          </button>
        </div>

        <div className="p-4">
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value.slice(0, 2200))}
            disabled={loading}
            className="w-full h-40 resize-none outline-none text-sm placeholder:text-black/40"
            placeholder="Edit caption..."
          />

          {error && (
            <div className="mt-3 text-sm text-red-600 whitespace-pre-wrap">
              {error}
            </div>
          )}

          <div className="mt-2 text-xs text-black/40 text-right">
            {caption.length} / 2200
          </div>
        </div>
      </div>
    </div>
  );
}
