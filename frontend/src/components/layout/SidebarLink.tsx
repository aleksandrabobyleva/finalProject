import React from "react";
import { NavLink } from "react-router-dom";

interface SidebarLinkProps {
  path: string;
  title: string;
  icon: string | React.ReactNode;
  iconActive?: string | React.ReactNode;
  className?: string;
  iconClassName?: string;
  profile_image?: string;
  collapsed?: boolean;
}

const SidebarLink: React.FC<SidebarLinkProps> = ({
  path,
  title,
  icon,
  iconActive,
  className,
  iconClassName,
  profile_image,
  collapsed = false,
}) => {
  const renderIcon = (
    iconItem: string | React.ReactNode,
    isActive: boolean,
  ) => {
    if (typeof iconItem === "string") {
      return (
        <img
          src={iconItem}
          alt={title}
          className={`
            w-6 h-6
            ${iconClassName || ""}
            ${profile_image ? "rounded-full object-cover" : ""}
            ${
              isActive && profile_image
                ? "ring-2 ring-[var(--color-primary-button)]"
                : ""
            }
          `}
        />
      );
    }
    return iconItem;
  };

  return (
    <NavLink
      to={path}
      className={({ isActive }) =>
        `
        flex items-center
        ${collapsed ? "justify-center" : "gap-4"}
        py-3 px-4
        text-[16px]
        hover:rounded-[8px]
        hover:bg-[var(--color-hover)]
        transition-all duration-200
        ${isActive ? "font-semibold" : "font-normal"}
        ${className || ""}
      `
      }>
      {({ isActive }) => (
        <>
          {renderIcon(isActive && iconActive ? iconActive : icon, isActive)}

          {/* TITLE */}
          <span
            className={`
              transition-all duration-200 whitespace-nowrap
              ${collapsed ? "opacity-0 w-0 overflow-hidden" : "opacity-100"}
            `}>
            {title}
          </span>
        </>
      )}
    </NavLink>
  );
};

export default SidebarLink;
