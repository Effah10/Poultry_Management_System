'use client';

import { ReactNode } from 'react';
import { useRouter } from 'next/navigation';

interface SidebarItemProps {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  isActive?: boolean;
  isCollapsed?: boolean;
  onClick?: () => void;
  children?: ReactNode;
}

export default function SidebarItem({
  name,
  icon: Icon,
  href = "#",
  isActive = false,
  isCollapsed = false,
  onClick,
  children
}: SidebarItemProps) {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onClick) {
      onClick();
    } else if (href && href !== '#') {
      router.push(href);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`
        group flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer
        ${isActive 
          ? 'bg-gray-700 text-white' 
          : 'text-gray-300 hover:bg-gray-700 hover:text-white'
        }
        ${isCollapsed ? 'justify-center' : ''}
      `}
      title={isCollapsed ? name : ''}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick(e as any);
        }
      }}
    >
      <div className="flex items-center">
        <Icon className={`w-5 h-5 ${isCollapsed ? '' : 'mr-3'}`} />
        {!isCollapsed && name}
      </div>
      {!isCollapsed && children}
    </div>
  );
}
