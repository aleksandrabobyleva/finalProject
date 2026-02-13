import React, { useMemo, useState } from "react";
import { EMOJI_CATEGORIES, EMOJI_TABS } from "../../utils/emojis";

export default function EmojiPicker({
  onPick,
}: {
  onPick: (emoji: string) => void;
}) {
  const [tab, setTab] = useState<(typeof EMOJI_TABS)[number]>("🙂");

  const list = useMemo(() => EMOJI_CATEGORIES[tab], [tab]);

  return (
    <div className="absolute bottom-[56px] left-4 bg-white border border-gray-200 rounded-xl shadow-lg w-[340px] overflow-hidden">
      <div className="flex items-center gap-1 px-2 py-2 border-b border-gray-100">
        {EMOJI_TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`w-9 h-9 rounded-lg flex items-center justify-center text-[18px] ${
              tab === t ? "bg-gray-100" : "hover:bg-gray-50"
            }`}
            aria-label={`Emoji tab ${t}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="p-3">
        <div className="grid grid-cols-8 gap-1">
          {list.map((e) => (
            <button
              key={e}
              onClick={() => onPick(e)}
              className="w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center text-[18px]"
              aria-label={`Emoji ${e}`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}