import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Profile } from "../../images/menu/index";

const THREADS = [
  { id: "nikita", name: "nikiita" },
  { id: "sashaa", name: "sashaa" },
];

export default function MessagesThread() {
  const { threadId } = useParams();
  const navigate = useNavigate();
  const [text, setText] = useState("");

  return (
    <div className="h-screen flex">
      {/* LEFT */}
      <section className="w-[360px] border-r ">
        

        {THREADS.map((t) => (
          <button
            key={t.id}
            onClick={() => navigate(`/direct/t/${t.id}`)}
            className={`w-full px-4 py-3 flex gap-3 hover:bg-gray-100 ${
              threadId === t.id ? "bg-gray-100" : ""
            }`}
          >
            <img src={Profile} className="w-10 h-10 rounded-full" />

            <div>
              <div className="font-medium">{t.name}</div>
              <div className="text-sm text-gray-500">
                sent a message · 2 week
              </div>
            </div>
          </button>
        ))}
      </section>

      {/* CHAT */}
      <section className="flex-1 flex flex-col">
        {/* header */}
        <div className="h-[60px] border-b flex items-center px-4 gap-3">
          <img src={Profile} className="w-8 h-8 rounded-full" />
          <div className="font-semibold">{threadId}</div>
        </div>

        {/* messages */}
        <div className="flex-1 p-6 space-y-4 overflow-y-auto">
          <div className="text-center text-gray-400 text-sm">
            Jun 26, 2024
          </div>

          <div className="bg-gray-100 p-3 rounded-xl max-w-md">
            Lorem ipsum dolor sit amet
          </div>

          <div className="bg-indigo-600 text-white p-3 rounded-xl max-w-md ml-auto">
            Lorem ipsum dolor sit amet
          </div>
        </div>

        {/* input */}
        <div className="border-t p-4 flex gap-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write message"
            className="flex-1 border rounded-full px-4 h-10"
          />
          <button className="px-4 py-2 bg-gray-100 rounded">Send</button>
        </div>
      </section>
    </div>
  );
}