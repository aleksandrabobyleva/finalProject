import React from "react";
import { useNavigate } from "react-router-dom";
import { Profile } from "../../images/menu/index";

const THREADS = [
  { id: "nikita", name: "nikiita" },
  { id: "sashaa", name: "sashaa" },
];

export default function MessagesInbox() {
  const navigate = useNavigate();

  return (
    <div className="h-screen flex">
      {/* LEFT */}
      <section className="w-[360px] border-r border-[var(--color-separator)]">
         

        <div className="overflow-y-auto">
          {THREADS.map((t) => (
            <button
              key={t.id}
              onClick={() => navigate(`/direct/t/${t.id}`)}
              className="w-full px-4 py-3 flex gap-3 hover:bg-gray-100"
            >
              <img
                src={Profile}
                className="w-10 h-10 rounded-full object-cover"
              />

              <div>
                <div className="font-medium">{t.name}</div>
                <div className="text-sm text-gray-500">
                  sent a message · 2 week
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* RIGHT */}
      <section className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <img
            src={Profile}
            className="w-20 h-20 rounded-full mx-auto mb-4"
          />

          <div className="font-semibold text-lg mb-2">Your messages</div>
          <div className="text-gray-500 mb-4">
            Select a chat to start messaging.
          </div>

          <button className="bg-blue-500 text-white px-4 py-2 rounded">
            Send message
          </button>
        </div>
      </section>
    </div>
  );
}