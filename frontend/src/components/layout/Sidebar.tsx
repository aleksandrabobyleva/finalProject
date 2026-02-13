import React, { useState } from "react";
import { Link } from "react-router-dom";

import {
  Logo,
  LogoIcon,
  Home,
  HomeFill,
  Search,
  Messages,
  MessagesFill,
  Explore,
  ExploreFill,
  Notifications,
  NotificationsFill,
  Create,
  CreateFill,
  Profile,
} from "../../images/menu/index.js";

import SidebarLink from "./SidebarLink";
import SidebarButton from "./SidebarButton";
import { useCurrentUser } from "../../hooks/userHooks";

import SearchPanel from "../layout/SearchPanel";
import NotificationsPanel, {
  type NotificationItem,
} from "../layout/NotificationsPanel";

import UserIcon from "../../images/menu/profile.png";
import NotificationDot from "../ui/NotificationDot";
import CreatePostModal from "../modal/CreatePostModal";

import { markAllNotificationsRead } from "../../api/notificationApi";
import { logoutUser } from "../../api/authApi";

export default function Sidebar() {
  const { user, refetch } = useCurrentUser();
  const unread = user?.unread_notifications_count ?? 0;

  const [collapsed] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const notifications: NotificationItem[] = [
    {
      id: "1",
      type: "follow",
      user: { username: "bellanovakov", name: "Bella", avatar: UserIcon },
      time: "6m",
    },
    {
      id: "2",
      type: "like",
      user: { username: "alex_dev", avatar: UserIcon },
      content: "liked your photo.",
      time: "13m",
    },
    {
      id: "3",
      type: "comment",
      user: { username: "maria_lee", avatar: UserIcon },
      content: 'commented: "Nice shot!"',
      time: "1h",
    },
  ];

  const closePanels = () => {
    setIsSearchOpen(false);
    setIsNotificationsOpen(false);
  };

  const openCreate = () => {
    closePanels();
    setIsCreateOpen(true);
  };

  const toggleNotifications = async () => {
    const next = !isNotificationsOpen;

    setIsNotificationsOpen(next);
    setIsSearchOpen(false);
    setIsCreateOpen(false);

    if (next && unread > 0) {
      try {
        await markAllNotificationsRead();
        await refetch?.();
      } catch (e) {
        console.error("markAllNotificationsRead failed:", e);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      window.location.href = "/login";
    } catch (e) {
      console.error("Logout error:", e);
    }
  };

  return (
    <>
      <aside
        className={`fixed top-0 left-0 h-screen bg-white border-r border-[var(--color-separator)]
        transition-all duration-300 z-50
        ${collapsed ? "w-[72px]" : "w-[244px]"}`}>
        <nav className="flex flex-col h-full gap-2 px-2 pt-6">
          <div
            className={`mb-6 ${
              collapsed ? "px-0 flex justify-center" : "px-4"
            }`}>
            <Link to="/" onClick={closePanels}>
              <img
                src={collapsed ? LogoIcon : Logo}
                alt="Logo"
                className={collapsed ? "w-8" : "w-28"}
              />
            </Link>
          </div>

          <SidebarLink
            path="/"
            title="Home"
            icon={Home}
            iconActive={HomeFill}
            collapsed={collapsed}
            onClick={closePanels}
          />

          <SidebarButton
            title="Search"
            icon={Search}
            active={isSearchOpen}
            collapsed={collapsed}
            onClick={() => {
              setIsSearchOpen((prev) => !prev);
              setIsNotificationsOpen(false);
              setIsCreateOpen(false);
            }}
          />

          <SidebarLink
            path="/explore"
            title="Explore"
            icon={Explore}
            iconActive={ExploreFill}
            collapsed={collapsed}
            onClick={closePanels}
          />

          <SidebarLink
            path="/direct/inbox"
            title="Messages"
            icon={Messages}
            iconActive={MessagesFill}
            collapsed={collapsed}
            onClick={closePanels}
          />

          <SidebarButton
            title="Notifications"
            icon={Notifications}
            iconActive={isNotificationsOpen ? NotificationsFill : Notifications}
            collapsed={collapsed}
            active={isNotificationsOpen}
            onClick={toggleNotifications}>
            {unread > 0 && !isNotificationsOpen && <NotificationDot />}
          </SidebarButton>

          <SidebarButton
            title="Create"
            icon={Create}
            iconActive={CreateFill}
            collapsed={collapsed}
            onClick={openCreate}
          />

          <SidebarLink
            path={user?.username ? `/profile/${user.username}` : "/login"}
            title="Profile"
            icon={user?.profile_image || Profile}
            iconActive={user?.profile_image || Profile}
            collapsed={collapsed}
            profile_image={user?.profile_image}
            className="mt-6"
            onClick={closePanels}
          />

          <div className="mt-auto px-2 pb-4">
            <button
              onClick={handleLogout}
              className="
                w-full flex items-center gap-4
                py-3 px-4 text-[16px]
                hover:bg-[var(--color-hover)]
                hover:rounded-[8px]
                transition-all duration-200
              ">
              Log out
            </button>
          </div>
        </nav>
      </aside>

      {isSearchOpen && (
        <SearchPanel
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onClose={() => setIsSearchOpen(false)}
        />
      )}

      {isNotificationsOpen && (
        <NotificationsPanel
          onClose={() => setIsNotificationsOpen(false)}
          notifications={notifications}
        />
      )}

      <CreatePostModal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={() => {}}
      />
    </>
  );
}
