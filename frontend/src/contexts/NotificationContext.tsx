'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  inAppNotificationsEnabled: boolean;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAllNotifications: () => void;
  setInAppNotificationsEnabled: (enabled: boolean) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [inAppNotificationsEnabled, setInAppNotificationsEnabled] = useState(true);

  // Load notifications and settings from localStorage on mount
  useEffect(() => {
    const loadNotifications = () => {
      try {
        const savedNotifications = localStorage.getItem('notifications');
        const savedSettings = localStorage.getItem('notificationSettings');
        
        if (savedNotifications) {
          setNotifications(JSON.parse(savedNotifications));
        }
        
        if (savedSettings) {
          const settings = JSON.parse(savedSettings);
          setInAppNotificationsEnabled(settings.inAppNotifications);
        }
      } catch (error) {
        console.error('Error loading notifications:', error);
      }
    };

    loadNotifications();
  }, []);

  // Save notifications to localStorage whenever they change
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('notifications', JSON.stringify(notifications));
    }
  }, [notifications]);

  // Calculate unread count
  const unreadCount = notifications.filter(notification => !notification.read).length;

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    // Only add notification if in-app notifications are enabled
    if (!inAppNotificationsEnabled) {
      return;
    }

    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      read: false
    };

    setNotifications(prev => [newNotification, ...prev]);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const handleSetInAppNotificationsEnabled = (enabled: boolean) => {
    setInAppNotificationsEnabled(enabled);
    
    // Update localStorage
    if (typeof window !== 'undefined') {
      const currentSettings = JSON.parse(localStorage.getItem('notificationSettings') || '{}');
      localStorage.setItem('notificationSettings', JSON.stringify({
        ...currentSettings,
        inAppNotifications: enabled
      }));
    }
  };

  const value = {
    notifications,
    unreadCount,
    inAppNotificationsEnabled,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearAllNotifications,
    setInAppNotificationsEnabled: handleSetInAppNotificationsEnabled
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}