'use client';

import { useState, useRef, useEffect } from 'react';
import { 
  Bars3Icon,
  BellIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline';
import { useNotifications } from '@/contexts/NotificationContext';
import { useAuth } from './AuthProvider';

interface TopNavbarProps {
  onMenuClick: () => void;
}

export default function TopNavbar({ onMenuClick }: TopNavbarProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { unreadCount } = useNotifications();
  const { authState, logout } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleProfileClick = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const handleNotificationClick = () => {
    // Navigate to notifications page - the count will be reset there
    window.location.href = '/dashboard/notifications';
  };

  const handleMenuAction = (action: string) => {
    if (action === 'Logout') {
      logout();
    } else {
      console.log(`${action} clicked`);
    }
    setIsProfileOpen(false);
  };

  return (
    <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        {/* Left side - Mobile menu button and Logo */}
        <div className="flex items-center">
          {/* Mobile hamburger menu */}
          <button
            onClick={onMenuClick}
            className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 lg:hidden mr-2"
            aria-label="Toggle sidebar"
          >
            <Bars3Icon className="w-6 h-6" />
          </button>
          
          {/* Logo/Title */}
          <div className="flex items-center">
            <div className="text-2xl mr-2">🐓</div>
            <h1 className="text-xl font-bold text-gray-900 hidden sm:block">
              Poultry Manager
            </h1>
            <h1 className="text-lg font-bold text-gray-900 sm:hidden">
              PM
            </h1>
          </div>
        </div>

        {/* Right side - Notifications and Profile */}
        <div className="flex items-center space-x-4">
          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={handleNotificationClick}
              className="p-2 rounded-full text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors relative"
              aria-label="Notifications"
            >
              <BellIcon className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </div>

          {/* User Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={handleProfileClick}
              className="flex items-center space-x-2 text-sm text-gray-700 hover:text-gray-900 transition-all duration-200 p-2 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-opacity-50"
              aria-label="User profile"
            >
              <div className="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center shadow-sm">
                <span className="text-white font-medium text-sm">
                  {authState.user?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
              </div>
              <span className="hidden sm:block font-medium">
                {authState.user?.name || 'User Profile'}
              </span>
              <ChevronDownIcon className={`w-4 h-4 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isProfileOpen && (
              <>
                {/* Backdrop */}
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setIsProfileOpen(false)}
                />
                
                {/* Dropdown */}
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl py-2 z-50 border border-gray-200 transform transition-all duration-200 ease-out origin-top-right scale-100 opacity-100">
                {/* User Info Header */}
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-semibold text-gray-900">
                    {authState.user?.name || 'User'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {authState.user?.email || 'user@example.com'}
                  </p>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-teal-100 text-teal-800 mt-2">
                    {authState.user?.role?.replace('_', ' ').toUpperCase() || 'USER'}
                  </span>
                </div>
                
                {/* Menu Items */}
                <div className="py-1">
                  <button
                    onClick={() => {
                      window.location.href = '/profile';
                      setIsProfileOpen(false);
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors group"
                  >
                    <UserCircleIcon className="w-4 h-4 mr-3 text-gray-400 group-hover:text-teal-600 transition-colors" />
                    <span className="group-hover:text-gray-900">My Profile</span>
                  </button>
                  
                  <div className="border-t border-gray-100 my-1"></div>
                  
                  <button
                    onClick={() => handleMenuAction('Logout')}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors group"
                  >
                    <ArrowRightOnRectangleIcon className="w-4 h-4 mr-3 text-red-400 group-hover:text-red-600 transition-colors" />
                    <span className="group-hover:text-red-700">Logout</span>
                  </button>
                </div>
                </div>
                </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
