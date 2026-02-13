import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar"; 

export default function MessagesLayout() {
  return (
    <div className="min-h-screen bg-white">
      <Sidebar />

       
      <main className="ml-[244px] min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}