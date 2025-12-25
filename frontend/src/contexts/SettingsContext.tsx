'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface UserPreferences {
  name: string;
  email: string;
  role: string;
  profilePicture?: string;
}

export interface NotificationSettings {
  email: boolean;
  sms: boolean;
  inApp: boolean;
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  passwordLastChanged: string;
}

export interface AppearanceSettings {
  theme: 'light' | 'dark';
  language: string;
  currency: string;
  dateFormat: string;
}

export interface SystemSettings {
  currency: string;
  dateFormat: string;
  language: string;
  timezone: string;
}

export interface DataManagementSettings {
  autoBackup: boolean;
  backupFrequency: string;
  exportFormat: string;
}

interface SettingsContextType {
  userPreferences: UserPreferences;
  notificationSettings: NotificationSettings;
  securitySettings: SecuritySettings;
  appearanceSettings: AppearanceSettings;
  systemSettings: SystemSettings;
  dataManagementSettings: DataManagementSettings;
  updateUserPreferences: (preferences: Partial<UserPreferences>) => void;
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => void;
  updateSecuritySettings: (settings: Partial<SecuritySettings>) => void;
  updateAppearanceSettings: (settings: Partial<AppearanceSettings>) => void;
  updateSystemSettings: (settings: Partial<SystemSettings>) => void;
  updateDataManagementSettings: (settings: Partial<DataManagementSettings>) => void;
  changePassword: (oldPassword: string, newPassword: string) => Promise<boolean>;
  showToast: (message: string, type: 'success' | 'error') => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [userPreferences, setUserPreferences] = useState<UserPreferences>({
    name: '',
    email: '',
    role: 'admin',
    profilePicture: ''
  });

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    email: true,
    sms: false,
    inApp: true
  });

  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorEnabled: false,
    passwordLastChanged: new Date().toISOString()
  });

  const [appearanceSettings, setAppearanceSettings] = useState<AppearanceSettings>({
    theme: 'light',
    language: 'en',
    currency: 'USD',
    dateFormat: 'MM/DD/YYYY'
  });

  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    currency: 'USD',
    dateFormat: 'MM/DD/YYYY',
    language: 'en',
    timezone: 'UTC'
  });

  const [dataManagementSettings, setDataManagementSettings] = useState<DataManagementSettings>({
    autoBackup: false,
    backupFrequency: 'weekly',
    exportFormat: 'CSV'
  });

  // Load settings from localStorage on mount
  useEffect(() => {
    const loadSettings = () => {
      const savedUserPrefs = localStorage.getItem('userPreferences');
      const savedNotifications = localStorage.getItem('notificationSettings');
      const savedSecurity = localStorage.getItem('securitySettings');
      const savedAppearance = localStorage.getItem('appearanceSettings');
      const savedSystem = localStorage.getItem('systemSettings');
      const savedDataManagement = localStorage.getItem('dataManagementSettings');

      if (savedUserPrefs) {
        setUserPreferences(JSON.parse(savedUserPrefs));
      }
      if (savedNotifications) {
        setNotificationSettings(JSON.parse(savedNotifications));
      }
      if (savedSecurity) {
        setSecuritySettings(JSON.parse(savedSecurity));
      }
      if (savedAppearance) {
        setAppearanceSettings(JSON.parse(savedAppearance));
      }
      if (savedSystem) {
        setSystemSettings(JSON.parse(savedSystem));
      }
      if (savedDataManagement) {
        setDataManagementSettings(JSON.parse(savedDataManagement));
      }
    };

    loadSettings();
  }, []);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('userPreferences', JSON.stringify(userPreferences));
  }, [userPreferences]);

  useEffect(() => {
    localStorage.setItem('notificationSettings', JSON.stringify(notificationSettings));
  }, [notificationSettings]);

  useEffect(() => {
    localStorage.setItem('securitySettings', JSON.stringify(securitySettings));
  }, [securitySettings]);

  useEffect(() => {
    localStorage.setItem('appearanceSettings', JSON.stringify(appearanceSettings));
  }, [appearanceSettings]);

  useEffect(() => {
    localStorage.setItem('systemSettings', JSON.stringify(systemSettings));
  }, [systemSettings]);

  useEffect(() => {
    localStorage.setItem('dataManagementSettings', JSON.stringify(dataManagementSettings));
  }, [dataManagementSettings]);

  const updateUserPreferences = (preferences: Partial<UserPreferences>) => {
    setUserPreferences(prev => ({ ...prev, ...preferences }));
  };

  const updateNotificationSettings = (settings: Partial<NotificationSettings>) => {
    setNotificationSettings(prev => ({ ...prev, ...settings }));
  };

  const updateSecuritySettings = (settings: Partial<SecuritySettings>) => {
    setSecuritySettings(prev => ({ ...prev, ...settings }));
  };

  const updateAppearanceSettings = (settings: Partial<AppearanceSettings>) => {
    setAppearanceSettings(prev => ({ ...prev, ...settings }));
  };

  const updateSystemSettings = (settings: Partial<SystemSettings>) => {
    setSystemSettings(prev => ({ ...prev, ...settings }));
  };

  const updateDataManagementSettings = (settings: Partial<DataManagementSettings>) => {
    setDataManagementSettings(prev => ({ ...prev, ...settings }));
  };

  const changePassword = async (oldPassword: string, newPassword: string): Promise<boolean> => {
    // Mock password change - in real app, this would call an API
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simulate password change
        setSecuritySettings(prev => ({
          ...prev,
          passwordLastChanged: new Date().toISOString()
        }));
        resolve(true);
      }, 1000);
    });
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    // Create a simple toast notification
    const toast = document.createElement('div');
    toast.className = `fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
      type === 'success' 
        ? 'bg-green-100 text-green-800 border border-green-200' 
        : 'bg-red-100 text-red-800 border border-red-200'
    }`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      document.body.removeChild(toast);
    }, 3000);
  };

  const value = {
    userPreferences,
    notificationSettings,
    securitySettings,
    appearanceSettings,
    systemSettings,
    dataManagementSettings,
    updateUserPreferences,
    updateNotificationSettings,
    updateSecuritySettings,
    updateAppearanceSettings,
    updateSystemSettings,
    updateDataManagementSettings,
    changePassword,
    showToast
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
