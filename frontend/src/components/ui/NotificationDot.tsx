import React from "react";

export default function NotificationDot() {
  return (
    <span
      className="
        absolute
        top-[6px]
        right-[-3px]
        w-[11px] h-[11px]
        bg-[#FF3040]
        rounded-full
        border-2 border-white
        shadow-sm
        animate-[pulseDot_2s_infinite]
      "
    />
  );
}