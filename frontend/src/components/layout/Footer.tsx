import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className=" bottom-0 left-0 w-full h-[138px] bg-white flex flex-col items-center justify-between py-[16px]  text-xs text-gray-500 z-50 shadow-t">
      <div className="flex flex-wrap justify-center gap-8 mt-[10px]">
        <Link to="/" className="hover:opacity-70 transition-opacity">
          Home
        </Link>
        <Link to="/search" className="hover:opacity-70 transition-opacity">
          Search
        </Link>
        <Link to="/explore" className="hover:opacity-70 transition-opacity">
          Explore
        </Link>
        <Link to="/messages" className="hover:opacity-70 transition-opacity">
          Messages
        </Link>
        <Link
          to="/notifications"
          className="hover:opacity-70 transition-opacity">
          Notifications
        </Link>
        <Link to="/create" className="hover:opacity-70 transition-opacity">
          Create
        </Link>
      </div>

      <div className="text-center mb-[28px] ">
        <p>©2025 Snapgram</p>
      </div>
    </footer>
  );
}
