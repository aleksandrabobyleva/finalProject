import React from "react";

export default function PostContent({
  image,
  onOpen,
}: {
  image: string;
  onOpen: () => void;
}) {
  return (
    <button
      onClick={onOpen}
      className="relative w-full mb-5 h-[585px] bg-gray-100 overflow-hidden"
      aria-label="Open post"
      type="button"
    >
      <img src={image} alt="Post" className="w-full h-full object-cover" />
    </button>
  );
}