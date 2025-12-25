'use client';

import { useState, useMemo } from 'react';
import { 
  BellIcon,
  ExclamationTriangleIcon,
  CurrencyDollarIcon,
  ReceiptRefundIcon,
  CubeIcon,
  ArrowsRightLeftIcon,
  BeakerIcon,
  CheckIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import { Notification, NotificationType } from '@/types/notifications';
import { formatDistanceToNow } from 'date-fns';
import { useNotifications } from '@/contexts/NotificationContext';

interface NotificationsContentProps {
  initialNotifications: Notification[];
}

const notificationIcons = {
  mortality: ExclamationTriangleIcon,
  sales: CurrencyDollarIcon,
  expenses: ReceiptRefundIcon,
  stock: CubeIcon,
  transfers: ArrowsRightLeftIcon,
  vaccines: BeakerIcon,
  general: BellIcon
};

const notificationColors = {
  mortality: 'text-red-600 bg-red-50',
  sales: 'text-green-600 bg-green-50',
  expenses: 'text-orange-600 bg-orange-50',
  stock: 'text-blue-600 bg-blue-50',
  transfers: 'text-purple-600 bg-purple-50',
  vaccines: 'text-teal-600 bg-teal-50',
  general: 'text-gray-600 bg-gray-50'
};

const filterOptions = [
  { value: 'all', label: 'All', count: 0 },
  { value: 'mortality', label: 'Mortality', count: 0 },
  { value: 'sales', label: 'Sales', count: 0 },
  { value: 'expenses', label: 'Expenses', count: 0 },
  { value: 'stock', label: 'Stock', count: 0 },
  { value: 'transfers', label: 'Transfers', count: 0 },
  { value: 'vaccines', label: 'Vaccines', count: 0 }
];

export default function NotificationsContent({ initialNotifications }: NotificationsContentProps) {
  const { notifications, markAsRead, markAllAsRead } = useNotifications();
  const [selectedFilter, setSelectedFilter] = useState<NotificationType | 'all'>('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Calculate filter counts
  const filterCounts = useMemo(() => {
    const counts = { all: notifications.length };
    filterOptions.slice(1).forEach(option => {
      counts[option.value as NotificationType] = notifications.filter(n => n.type === option.value).length;
    });
    return counts;
  }, [notifications]);

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    if (selectedFilter === 'all') {
      return notifications;
    }
    return notifications.filter(notification => notification.type === selectedFilter);
  }, [notifications, selectedFilter]);

  // Functions are now provided by the context

  // Get unread count
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Notifications</h1>
        <p className="text-lg text-gray-600">
          Keep track of all important farm events in one place.
        </p>
      </div>

      {/* Stats and Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <BellIcon className="w-5 h-5 text-gray-500" />
              <span className="text-sm text-gray-600">
                {notifications.length} total notifications
              </span>
            </div>
            {unreadCount > 0 && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className="text-sm font-medium text-red-600">
                  {unreadCount} unread
                </span>
              </div>
            )}
          </div>
          
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="flex items-center space-x-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
            >
              <CheckIcon className="w-4 h-4" />
              <span>Mark All as Read</span>
            </button>
          )}
        </div>

        {/* Filter Bar */}
        <div className="relative">
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <FunnelIcon className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-900">
              {selectedFilter === 'all' ? 'All Notifications' : 
               filterOptions.find(opt => opt.value === selectedFilter)?.label}
            </span>
            <span className="text-xs text-gray-600">
              ({filteredNotifications.length})
            </span>
          </button>

          {isFilterOpen && (
            <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
              <div className="p-2">
                {filterOptions.map(option => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setSelectedFilter(option.value as NotificationType | 'all');
                      setIsFilterOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                      selectedFilter === option.value
                        ? 'bg-teal-50 text-teal-700 font-medium'
                        : 'text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{option.label}</span>
                      <span className="text-xs text-gray-600">
                        {filterCounts[option.value as keyof typeof filterCounts]}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-12">
            <BellIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
            <p className="text-gray-500">
              {selectedFilter === 'all' 
                ? "You're all caught up! No notifications to show."
                : `No ${selectedFilter} notifications found.`
              }
            </p>
          </div>
        ) : (
          filteredNotifications.map(notification => {
            const Icon = notificationIcons[notification.type];
            const colorClasses = notificationColors[notification.type];
            
            return (
              <div
                key={notification.id}
                className={`bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 ${
                  !notification.read ? 'bg-blue-50 border-blue-200' : ''
                }`}
              >
                <div className="p-6">
                  <div className="flex items-start space-x-4">
                    {/* Icon */}
                    <div className={`p-3 rounded-full ${colorClasses}`}>
                      <Icon className="w-6 h-6" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className={`text-lg font-medium ${
                            !notification.read ? 'text-gray-900' : 'text-gray-700'
                          }`}>
                            {notification.title}
                          </h3>
                          <p className="text-gray-600 mt-1">
                            {notification.description}
                          </p>
                          <p className="text-sm text-gray-500 mt-2">
                            {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center space-x-2 ml-4">
                          {!notification.read && (
                            <button
                              onClick={() => markAsRead(notification.id)}
                              className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-full transition-colors"
                              title="Mark as read"
                            >
                              <CheckIcon className="w-4 h-4" />
                            </button>
                          )}
                          {!notification.read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
