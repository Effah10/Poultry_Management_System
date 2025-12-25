'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../components/AuthProvider';
import { useLanguage, SUPPORTED_LANGUAGES } from '../../../contexts/LanguageContext';
import { useTranslation } from '../../../hooks/useTranslation';
import DashboardLayout from '../../../components/DashboardLayout';
import { 
  ArrowLeftIcon,
  CogIcon,
  GlobeAltIcon,
  ClockIcon,
  BellIcon,
  ExclamationTriangleIcon,
  CheckIcon,
  XMarkIcon,
  DocumentTextIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

interface SystemSettings {
  language: string;
  timezone: string;
  dailyReports: boolean;
  systemAlerts: boolean;
  systemLogs: boolean;
  notifications: boolean;
  autoUpdates: boolean;
}


export default function SystemSettingsPage() {
  const { authState, isLoading: authLoading } = useAuth();
  const { currentLanguage, setLanguage, isLoading: languageLoading } = useLanguage();
  const t = useTranslation();
  const router = useRouter();
  
  const [isEditing, setIsEditing] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  
  // System settings
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    language: currentLanguage.code,
    timezone: 'auto',
    dailyReports: true,
    systemAlerts: true,
    systemLogs: true,
    notifications: true,
    autoUpdates: true
  });
  
  const [originalSettings, setOriginalSettings] = useState<SystemSettings>({
    language: currentLanguage.code,
    timezone: 'auto',
    dailyReports: true,
    systemAlerts: true,
    systemLogs: true,
    notifications: true,
    autoUpdates: true
  });


  // Auto-detect timezone
  useEffect(() => {
    const detectedTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setSystemSettings(prev => ({ ...prev, timezone: detectedTimezone }));
  }, []);

  useEffect(() => {
    if (!authLoading && !languageLoading && !authState.isAuthenticated) {
      router.push('/login');
    }
  }, [authState.isAuthenticated, authLoading, languageLoading, router]);

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('systemSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setSystemSettings(settings);
      setOriginalSettings(settings);
    }
  }, []);

  // Update language when currentLanguage changes
  useEffect(() => {
    setSystemSettings(prev => ({ ...prev, language: currentLanguage.code }));
  }, [currentLanguage]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const handleSettingChange = (field: keyof SystemSettings, value: any) => {
    setSystemSettings(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
    
    // Update global language context when language changes
    if (field === 'language') {
      setLanguage(value);
    }
  };

  const handleSaveChanges = () => {
    try {
      // Save system settings to localStorage
      localStorage.setItem('systemSettings', JSON.stringify(systemSettings));

      setIsEditing(false);
      setHasChanges(false);
      setOriginalSettings({ ...systemSettings });
      showToast('success', 'System settings updated successfully!');
    } catch (error) {
      showToast('error', 'Failed to save changes. Please try again.');
    }
  };

  const handleCancel = () => {
    setSystemSettings({ ...originalSettings });
    setIsEditing(false);
    setHasChanges(false);
  };


  if (authLoading || languageLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t.loading}</p>
        </div>
      </div>
    );
  }

  if (!authState.isAuthenticated) {
    return null; // Will redirect to login
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/settings')}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mb-4"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            {t.back} {t.settings}
          </button>
          <h1 className="text-3xl font-bold text-gray-900">{t.systemSettingsTitle}</h1>
          <p className="text-gray-600 mt-2">Configure system preferences and manage data</p>
        </div>

        {/* General Settings Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <CogIcon className="w-6 h-6 text-teal-600" />
              <h2 className="text-xl font-semibold text-gray-900">{t.generalSettings}</h2>
            </div>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors"
              >
                {t.editSettings}
              </button>
            ) : (
              <div className="flex space-x-3">
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                >
                  {t.cancel}
                </button>
                <button
                  onClick={handleSaveChanges}
                  className={`px-4 py-2 text-white rounded-md transition-colors ${
                    hasChanges 
                      ? 'bg-teal-600 hover:bg-teal-700' 
                      : 'bg-gray-400 cursor-not-allowed'
                  }`}
                  disabled={!hasChanges}
                >
                  {t.saveChanges}
                </button>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {/* Language Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t.defaultLanguage}
              </label>
              <select
                value={systemSettings.language}
                onChange={(e) => handleSettingChange('language', e.target.value)}
                disabled={!isEditing}
                className={`w-full px-3 py-2 border rounded-md shadow-sm transition-colors ${
                  isEditing 
                    ? 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white text-gray-900' 
                    : 'border-gray-300 bg-gray-50 text-gray-500'
                }`}
              >
                {SUPPORTED_LANGUAGES.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.flag} {language.nativeName} ({language.name})
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Current: {currentLanguage.flag} {currentLanguage.nativeName}
              </p>
            </div>

            {/* Timezone Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t.timeZone}
              </label>
              <select
                value={systemSettings.timezone}
                onChange={(e) => handleSettingChange('timezone', e.target.value)}
                disabled={!isEditing}
                className={`w-full px-3 py-2 border rounded-md shadow-sm transition-colors ${
                  isEditing 
                    ? 'border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white text-gray-900' 
                    : 'border-gray-300 bg-gray-50 text-gray-500'
                }`}
              >
                <option value="auto">Auto-detect ({Intl.DateTimeFormat().resolvedOptions().timeZone})</option>
                <option value="America/New_York">Eastern Time (ET)</option>
                <option value="America/Chicago">Central Time (CT)</option>
                <option value="America/Denver">Mountain Time (MT)</option>
                <option value="America/Los_Angeles">Pacific Time (PT)</option>
                <option value="Europe/London">London (GMT)</option>
                <option value="Europe/Paris">Paris (CET)</option>
                <option value="Asia/Tokyo">Tokyo (JST)</option>
                <option value="Asia/Shanghai">Shanghai (CST)</option>
              </select>
            </div>

          </div>
        </div>

        {/* General Controls Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center space-x-3 mb-6">
            <CogIcon className="w-6 h-6 text-teal-600" />
            <h2 className="text-xl font-semibold text-gray-900">General Controls</h2>
          </div>

          <div className="space-y-6">
            {/* System Logs Toggle */}
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <DocumentTextIcon className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-base font-medium text-gray-900">Enable System Logs</p>
                  <p className="text-sm text-gray-500">Record system activities and events for debugging</p>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <button
                  onClick={() => handleSettingChange('systemLogs', !systemSettings.systemLogs)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    systemSettings.systemLogs ? 'bg-teal-600' : 'bg-gray-200'
                  } cursor-pointer`}
                >
                  <span className="sr-only">Enable System Logs</span>
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      systemSettings.systemLogs ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <p className="text-xs text-gray-500 mt-1">
                  {systemSettings.systemLogs ? 'System Logs Enabled' : 'System Logs Disabled'}
                </p>
              </div>
            </div>

            {/* Notifications Toggle */}
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <BellIcon className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-base font-medium text-gray-900">Enable Notifications</p>
                  <p className="text-sm text-gray-500">Receive system notifications and alerts</p>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <button
                  onClick={() => handleSettingChange('notifications', !systemSettings.notifications)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    systemSettings.notifications ? 'bg-teal-600' : 'bg-gray-200'
                  } cursor-pointer`}
                >
                  <span className="sr-only">Enable Notifications</span>
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      systemSettings.notifications ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <p className="text-xs text-gray-500 mt-1">
                  {systemSettings.notifications ? 'Notifications Enabled' : 'Notifications Disabled'}
                </p>
              </div>
            </div>

            {/* Auto Updates Toggle */}
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <ArrowPathIcon className="w-5 h-5 text-purple-500" />
                <div>
                  <p className="text-base font-medium text-gray-900">Allow Auto Updates</p>
                  <p className="text-sm text-gray-500">Automatically download and install system updates</p>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <button
                  onClick={() => handleSettingChange('autoUpdates', !systemSettings.autoUpdates)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    systemSettings.autoUpdates ? 'bg-teal-600' : 'bg-gray-200'
                  } cursor-pointer`}
                >
                  <span className="sr-only">Allow Auto Updates</span>
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      systemSettings.autoUpdates ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <p className="text-xs text-gray-500 mt-1">
                  {systemSettings.autoUpdates ? 'Auto Updates Enabled' : 'Auto Updates Disabled'}
                </p>
              </div>
            </div>
          </div>
        </div>


        {/* Notifications Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <BellIcon className="w-6 h-6 text-teal-600" />
            <h2 className="text-xl font-semibold text-gray-900">{t.systemNotifications}</h2>
          </div>

          <div className="space-y-6">
            {/* Daily Reports Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">{t.dailyReports}</p>
                <p className="text-xs text-gray-500">Receive daily email summaries of system activity</p>
              </div>
              <button
                onClick={() => handleSettingChange('dailyReports', !systemSettings.dailyReports)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  systemSettings.dailyReports ? 'bg-teal-600' : 'bg-gray-200'
                } cursor-pointer`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    systemSettings.dailyReports ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* System Alerts Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Enable System Alerts</p>
                <p className="text-xs text-gray-500">Get notified about system issues and low storage</p>
              </div>
              <button
                onClick={() => handleSettingChange('systemAlerts', !systemSettings.systemAlerts)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  systemSettings.systemAlerts ? 'bg-teal-600' : 'bg-gray-200'
                } cursor-pointer`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    systemSettings.systemAlerts ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>


        {/* Toast Notification */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
            toast.type === 'success' 
              ? 'bg-green-100 text-green-800 border border-green-200' 
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            <div className="flex items-center">
              {toast.type === 'success' ? (
                <CheckIcon className="w-5 h-5 mr-2" />
              ) : (
                <ExclamationTriangleIcon className="w-5 h-5 mr-2" />
              )}
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}