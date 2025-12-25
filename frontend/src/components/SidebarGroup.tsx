'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronDownIcon, ChevronRightIcon, PlusIcon } from '@heroicons/react/24/outline';
import SidebarItem from './SidebarItem';

interface SubMenuItem {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
}

interface SidebarGroupProps {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  subItems: SubMenuItem[];
  isCollapsed?: boolean;
  defaultOpen?: boolean;
  showAddButton?: boolean;
  onAddClick?: () => void;
  mainHref?: string; // Add main href for the group item
}

export default function SidebarGroup({
  name,
  icon: Icon,
  subItems,
  isCollapsed = false,
  defaultOpen = false,
  showAddButton = false,
  onAddClick,
  mainHref
}: SidebarGroupProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(defaultOpen);

  // Auto-open dropdown if current pathname matches any sub-item
  useEffect(() => {
    if (subItems && subItems.length > 0) {
      const hasActiveSubItem = subItems.some(subItem => pathname === subItem.href);
      if (hasActiveSubItem) {
        setIsOpen(true);
      }
    }
  }, [pathname, subItems]);

  const toggleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isCollapsed) {
      setIsOpen(!isOpen);
    }
  };

  return (
    <div className="space-y-1">
      {/* Main group item */}
      <div className="relative">
        <SidebarItem
          name={name}
          icon={Icon}
          isCollapsed={isCollapsed}
          href={mainHref}
          isActive={mainHref ? pathname === mainHref : false}
        />
        {!isCollapsed && (
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
            {showAddButton && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAddClick?.();
                }}
                className="p-1 rounded hover:bg-gray-700 transition-colors"
                title="Add new item"
              >
                <PlusIcon className="w-4 h-4 text-gray-400 hover:text-white" />
              </button>
            )}
            {/* Only show dropdown arrow if there are subpages */}
            {subItems && subItems.length > 0 && (
              <button
                onClick={toggleOpen}
                className="p-1 rounded hover:bg-gray-700 transition-colors"
                title={isOpen ? 'Collapse menu' : 'Expand menu'}
              >
                {isOpen ? (
                  <ChevronDownIcon className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronRightIcon className="w-4 h-4 text-gray-400" />
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Submenu items */}
      {!isCollapsed && isOpen && subItems && subItems.length > 0 && (
        <div className="ml-6 space-y-1">
          {subItems.map((subItem) => (
            <SidebarItem
              key={subItem.name}
              name={subItem.name}
              icon={subItem.icon}
              href={subItem.href}
              isActive={pathname === subItem.href}
              isCollapsed={false}
            />
          ))}
        </div>
      )}
    </div>
  );
}
