import React, { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPost } from "../../api/postsApi";
import { useCurrentUser } from "../../hooks/userHooks";

import DownloadImg from "../../images/download.svg";
import EmojiPicker from "../modal/EmojiPicker";

type Props = {
  open: boolean;
  onClose: () => void;
};

type CoverPos = { x: number; y: number }; 

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function DraggableThumb({
  src,
  loading,
  onRemove,
  pos,
  onPosChange,
}: {
  src: string;
  loading: boolean;
  onRemove: () => void;
  pos: CoverPos;
  onPosChange: (p: CoverPos) => void;
}) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const startRef = useRef<{
    cx: number;
    cy: number;
    px: number;
    py: number;
  } | null>(null);

  const onPointerDown: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (loading) return;
    e.preventDefault();
    e.stopPropagation();

    const box = boxRef.current;
    if (!box) return;

    draggingRef.current = true;
    (e.currentTarget as any).setPointerCapture?.(e.pointerId);

    startRef.current = {
      cx: e.clientX,
      cy: e.clientY,
      px: pos.x,
      py: pos.y,
    };
  };

  const onPointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!draggingRef.current) return;

    const box = boxRef.current;
    const start = startRef.current;
    if (!box || !start) return;

    const rect = box.getBoundingClientRect();
    const dx = e.clientX - start.cx;
    const dy = e.clientY - start.cy;

    const nx = clamp(start.px + (dx / rect.width) * 100, 0, 100);
    const ny = clamp(start.py + (dy / rect.height) * 100, 0, 100);

    onPosChange({ x: nx, y: ny });
  };

  const stopDrag: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    startRef.current = null;
    (e.currentTarget as any).releasePointerCapture?.(e.pointerId);
  };

  return (
    <div
      ref={boxRef}
      className="relative aspect-square rounded-lg overflow-hidden bg-black/5 cursor-grab active:cursor-grabbing select-none"
      title="Drag to reposition"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}>
      <img
        src={src}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ objectPosition: `${pos.x}% ${pos.y}%` }}
      />

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="absolute top-1 right-1 bg-black/60 text-white text-xs px-2 py-1 rounded-md hover:bg-black/70 disabled:opacity-50"
        disabled={loading}
        aria-label="Remove">
        ✕
      </button>

      <div className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] px-2 py-1 rounded-md">
        drag
      </div>
    </div>
  );
}

export default function CreatePostModal({ open, onClose }: Props) {
  const { user } = useCurrentUser();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [positions, setPositions] = useState<CoverPos[]>([]);
  const [caption, setCaption] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [emojiOpen, setEmojiOpen] = useState(false);

  const previews = useMemo(
    () => files.map((f) => URL.createObjectURL(f)),
    [files],
  );

  // avoid memory leaks from createObjectURL
  useEffect(() => {
    return () => {
      previews.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [previews]);

  const reset = () => {
    setFiles([]);
    setPositions([]);
    setCaption("");
    setError("");
    setDragOver(false);
    setLoading(false);
    setEmojiOpen(false);
  };

  const close = () => {
    reset();
    onClose();
  };

  const safeClose = () => {
    if (loading) return;
    close();
  };

  const onPickFiles = () => {
    if (loading) return;
    inputRef.current?.click();
  };

  const addFiles = (incoming: File[]) => {
    const imagesOnly = incoming.filter((f) => f.type.startsWith("image/"));

    const remaining = 10 - files.length;
    const toAdd = imagesOnly.slice(0, remaining);
    if (!toAdd.length) return;

    setFiles((prev) => [...prev, ...toAdd]);
    setPositions((prev) => [...prev, ...toAdd.map(() => ({ x: 50, y: 50 }))]);
  };

  const onInputChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    addFiles(Array.from(e.target.files || []));
    e.target.value = "";
  };

  const onDrop: React.DragEventHandler<HTMLDivElement> = (e) => {
    e.preventDefault();
    if (loading) return;
    setDragOver(false);
    addFiles(Array.from(e.dataTransfer.files || []));
  };

  const removeAt = (idx: number) => {
    if (loading) return;
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setPositions((prev) => prev.filter((_, i) => i !== idx));
  };

  const onSubmit = async () => {
    setError("");

    if (!files.length) return setError("Select at least 1 photo.");
    if (!caption.trim()) return setError("Write a caption.");

    setLoading(true);
    try {
      await createPost({
        content: caption.trim(),
        images: files,
        
      });

     
      const username = user?.username;
      const profilePath = username
        ? `/profile/${username}?r=${Date.now()}`
        : "/";

      close();
      navigate(profilePath);
    } catch (e: any) {
      setError(e?.response?.data?.message || "Failed to create post.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  const username = user?.username ?? "username";
  const avatar =
    (user as any)?.profile_image ?? "https://via.placeholder.com/40?text=U";

  return (
    <div
      className="fixed inset-0 z-[1000] bg-black/50 flex items-center justify-center p-4"
      onMouseDown={safeClose}>
      <div
        className="w-full max-w-[1180px] h-[82vh] bg-white rounded-2xl overflow-hidden"
        onMouseDown={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="h-12 border-b border-[var(--color-separator)] flex items-center justify-center relative">
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 text-black/70 hover:text-black disabled:opacity-50"
            onClick={safeClose}
            disabled={loading}
            aria-label="Close">
            <X size={20} />
          </button>

          <div className="font-semibold">Create new post</div>

          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#0095F6] hover:opacity-70 disabled:opacity-40"
            onClick={onSubmit}
            disabled={loading || !files.length}>
            {loading ? "Sharing..." : "Share"}
          </button>
        </div>

        {/* Body */}
        <div className="h-[calc(82vh-48px)] min-h-0 grid grid-cols-1 md:grid-cols-[1.45fr_0.55fr]">
          {/* Left */}
          <div className="border-r border-[var(--color-separator)] bg-white min-h-0">
            {!files.length ? (
              <div
                className={`w-full h-full flex items-center justify-center ${
                  dragOver ? "bg-black/5" : ""
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!loading) setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}>
                <button
                  type="button"
                  onClick={onPickFiles}
                  disabled={loading}
                  className="flex items-center justify-center"
                  aria-label="Select photos">
                  <img
                    src={DownloadImg}
                    alt="Upload"
                    className="w-[284px] h-[284px] opacity-70 hover:opacity-100 transition"
                    draggable={false}
                  />
                </button>

                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={onInputChange}
                />
              </div>
            ) : (
              <div className="w-full h-full p-3 overflow-y-auto">
                <div className="grid grid-cols-3 gap-2 content-start">
                  {previews.map((src, idx) => (
                    <DraggableThumb
                      key={idx}
                      src={src}
                      loading={loading}
                      onRemove={() => removeAt(idx)}
                      pos={positions[idx] ?? { x: 50, y: 50 }}
                      onPosChange={(p) =>
                        setPositions((prev) => {
                          const next = [...prev];
                          next[idx] = p;
                          return next;
                        })
                      }
                    />
                  ))}

                  {files.length < 10 && (
                    <button
                      type="button"
                      onClick={onPickFiles}
                      className="aspect-square rounded-lg border border-dashed border-[var(--color-separator)] flex items-center justify-center text-sm hover:bg-black/5 disabled:opacity-50"
                      disabled={loading}>
                      + Add
                    </button>
                  )}
                </div>

                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={onInputChange}
                />
              </div>
            )}
          </div>

          {/* Right */}
          <div
            className="flex flex-col relative min-h-0"
            onMouseDown={() => {
              if (emojiOpen) setEmojiOpen(false);
            }}>
            {/* user row */}
            <div className="h-14 px-4 flex items-center gap-3 border-b border-[var(--color-separator)]">
              <div className="w-8 h-8 rounded-full overflow-hidden bg-black/5">
                <img
                  src={avatar}
                  alt=""
                  className="w-14 h-full object-cover"
                />
              </div>
              <div className="font-semibold text-sm">{username}</div>
            </div>

            <div className="flex-1 min-h-0 px-4 py-3">
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value.slice(0, 2200))}
                placeholder="Write a caption..."
                disabled={loading}
                className="w-full h-full resize-none outline-none text-sm placeholder:text-black/40"
              />
            </div>

            <div
              className="h-12 px-4 flex items-center justify-between border-t border-[var(--color-separator)] relative"
              onMouseDown={(e) => e.stopPropagation()}>
              <div className="relative">
                <button
                  type="button"
                  className="text-black/50 hover:text-black/70 disabled:opacity-50"
                  onClick={() => setEmojiOpen((v) => !v)}
                  aria-label="Open emoji picker"
                  disabled={loading}>
                  🙂
                </button>

                {emojiOpen && (
                  <EmojiPicker
                    onPick={(emoji) => {
                      setCaption((prev) => (prev + emoji).slice(0, 2200));
                      setEmojiOpen(false);
                    }}
                  />
                )}
              </div>

              <div className="text-xs text-black/40">
                {caption.length} / 2200
              </div>
            </div>

            {error && (
              <div className="px-4 py-2 text-sm text-red-600 border-t border-[var(--color-separator)]">
                {error}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
