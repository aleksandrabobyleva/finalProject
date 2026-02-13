import React, { useState } from "react";
import { Smile } from "lucide-react";
import EmojiPicker from "./EmojiPicker";

export default function PostModalComposer({
  value,
  onChange,
  sending,
  onSubmit,
  onPickEmoji,
  inputRef,
}: {
  value: string;
  onChange: (v: string) => void;
  sending: boolean;
  onSubmit: () => void;
  onPickEmoji: (e: string) => void;
  inputRef: React.RefObject<HTMLInputElement>;
}) {
  const [open, setOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;

    const trimmed = value.trim();
    if (!trimmed) return;

    onSubmit();
    setOpen(false);
  };

  return (
    <div className="border-t border-gray-200 px-4 py-3 relative">
      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        {/* Emoji button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="hover:opacity-70"
          aria-label="Emoji">
          <Smile className="w-6 h-6 text-black" />
        </button>

        {/* Input */}
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
            }
          }}
          placeholder="Add a comment…"
          className="flex-1 text-[13px] outline-none"
        />

        {/* Send */}
        <button
          type="submit"
          disabled={sending || !value.trim()}
          className="text-[13px] font-semibold text-[#0095F6] disabled:opacity-40">
          {sending ? "Sending..." : "Send"}
        </button>
      </form>

      {/* Emoji picker */}
      {open && (
        <div className="absolute bottom-[54px] left-4">
          <EmojiPicker onPick={(e) => onPickEmoji(e)} />
        </div>
      )}
    </div>
  );
}
