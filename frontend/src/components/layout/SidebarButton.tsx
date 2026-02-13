import React from "react";

interface SidebarButtonProps {
  onClick?: () => void;
  icon: string;
  iconActive?: string;
  title: string;
  active?: boolean;
  collapsed?: boolean;
  children?: React.ReactNode;
}

export default function SidebarButton({
  onClick,
  icon,
  iconActive,
  title,
  active = false,
  collapsed = false,
  children,
}: SidebarButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`
        relative
        flex items-center
        ${collapsed ? "justify-center" : "gap-4"}
        py-3 px-4
        text-[16px]
        transition-all duration-200
        hover:bg-[var(--color-hover)]
        hover:rounded-[8px]
        ${active ? "font-semibold" : "font-normal"}
        w-full
      `}
      type="button">
      <span className="relative inline-flex">
        <img
          src={active && iconActive ? iconActive : icon}
          alt={title}
          className="w-6 h-6"
        />
        {children}
      </span>

      <span
        className={`
          transition-all duration-200 whitespace-nowrap
          ${collapsed ? "opacity-0 w-0 overflow-hidden" : "opacity-100"}
        `}>
        {title}
      </span>
    </button>
  );
}
