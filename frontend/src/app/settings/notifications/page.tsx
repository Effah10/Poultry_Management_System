'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../components/AuthProvider';
import { useNotifications } from '../../../contexts/NotificationContext';
import { useTranslation } from '../../../hooks/useTranslation';
import DashboardLayout from '../../../components/DashboardLayout';
import {
  ArrowLeftIcon,
  BellIcon,
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  ChatBubbleLeftRightIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ShoppingCartIcon,
  HeartIcon,
  ArrowPathIcon,
  CircleStackIcon,
  CurrencyDollarIcon,
  ReceiptPercentIcon,
  CreditCardIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

interface NotificationChannels {
  email: boolean;
  sms: boolean;
  inApp: boolean;
}

interface NotificationCategories {
  purchases: boolean;
  mortalityDeaths: boolean;
  transfers: boolean;
  eggProduction: boolean;
  sales: boolean;
  expenses: boolean;
  payments: boolean;
  systemUpdatesAlerts: boolean;
}

interface NotificationSettings {
  channels: NotificationChannels;
  categories: NotificationCategories;
  deliveryPreference: 'immediate' | 'daily' | 'weekly';
}

export default function NotificationSettingsPage() {
  const { authState, isLoading: authLoading } = useAuth();
  const { setInAppNotificationsEnabled, addNotification } = useNotifications();
  const t = useTranslation();
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings | null>(null);

  const [originalSettings, setOriginalSettings] = useState<NotificationSettings | null>(null);

  useEffect(() => {
    if (!authLoading && !authState.isAuthenticated) {
      router.push('/login');
    }
  }, [authState.isAuthenticated, authLoading, router]);

  // Load settings from localStorage
  useEffect(() => {
    const defaultSettings: NotificationSettings = {
      channels: {
        email: true,
        sms: false,
        inApp: true
      },
      categories: {
        purchases: true,
        mortalityDeaths: true,
        transfers: true,
        eggProduction: true,
        sales: true,
        expenses: false,
        payments: true,
        systemUpdatesAlerts: true
      },
      deliveryPreference: 'immediate'
    };

    const savedSettings = localStorage.getItem('notificationSettings');
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        setNotificationSettings(settings);
        setOriginalSettings(settings);
      } catch (error) {
        console.error('Error loading notification settings:', error);
        setNotificationSettings(defaultSettings);
        setOriginalSettings(defaultSettings);
      }
    } else {
      setNotificationSettings(defaultSettings);
      setOriginalSettings(defaultSettings);
    }
  }, []);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const handleChannelChange = (channel: keyof NotificationChannels, value: boolean) => {
    if (!notificationSettings) return;
    
    setNotificationSettings(prev => ({
      ...prev!,
      channels: {
        ...prev!.channels,
        [channel]: value
      }
    }));
    setHasChanges(true);
  };

  const handleCategoryChange = (category: keyof NotificationCategories, value: boolean) => {
    if (!notificationSettings) return;
    
    setNotificationSettings(prev => ({
      ...prev!,
      categories: {
        ...prev!.categories,
        [category]: value
      }
    }));
    setHasChanges(true);
  };

  const handleDeliveryPreferenceChange = (preference: 'immediate' | 'daily' | 'weekly') => {
    if (!notificationSettings) return;
    
    setNotificationSettings(prev => ({
      ...prev!,
      deliveryPreference: preference
    }));
    setHasChanges(true);
  };

  const handleSavePreferences = () => {
    if (!notificationSettings) return;
    
    try {
      // Save to localStorage
      localStorage.setItem('notificationSettings', JSON.stringify(notificationSettings));
      
      // Sync with NotificationContext for bell icon
      setInAppNotificationsEnabled(notificationSettings.channels.inApp);
      
      setOriginalSettings({ ...notificationSettings });
      setIsEditing(false);
      setHasChanges(false);
      showToast('success', t.preferencesUpdated);
    } catch (error) {
      showToast('error', 'Failed to save notification preferences.');
    }
  };

  const handleCancel = () => {
    if (!originalSettings) return;
    
    setNotificationSettings({ ...originalSettings });
    setIsEditing(false);
    setHasChanges(false);
  };

  if (authLoading || !notificationSettings) {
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
          <h1 className="text-3xl font-bold text-gray-900">{t.notificationsSettingsTitle}</h1>
          <p className="text-gray-600 mt-2">Configure your notification preferences and delivery settings</p>
        </div>

        {/* Notification Channels Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <BellIcon className="w-6 h-6 text-teal-600" />
              <h2 className="text-xl font-semibold text-gray-900">{t.notificationChannels}</h2>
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
                  onClick={handleSavePreferences}
                  className={`px-4 py-2 text-white rounded-md transition-colors ${
                    hasChanges 
                      ? 'bg-teal-600 hover:bg-teal-700' 
                      : 'bg-gray-400 cursor-not-allowed'
                  }`}
                  disabled={!hasChanges}
                >
                  {t.savePreferences}
                </button>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {/* Email Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <EnvelopeIcon className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-base font-medium text-gray-900">{t.emailNotifications}</p>
                  <p className="text-sm text-gray-500">📧 Receive notifications via email</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationSettings?.channels?.email || false}
                  onChange={(e) => handleChannelChange('email', e.target.checked)}
                  disabled={!isEditing}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>

            {/* SMS Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <DevicePhoneMobileIcon className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-base font-medium text-gray-900">{t.smsNotifications}</p>
                  <p className="text-sm text-gray-500">📱 Receive notifications via SMS</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationSettings?.channels?.sms || false}
                  onChange={(e) => handleChannelChange('sms', e.target.checked)}
                  disabled={!isEditing}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>

            {/* In-App Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <ChatBubbleLeftRightIcon className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-base font-medium text-gray-900">{t.inAppNotifications}</p>
                  <p className="text-sm text-gray-500">🔔 Receive notifications in the dashboard</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationSettings?.channels?.inApp || false}
                  onChange={(e) => handleChannelChange('inApp', e.target.checked)}
                  disabled={!isEditing}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Notification Categories Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center space-x-3 mb-6">
            <BellIcon className="w-6 h-6 text-teal-600" />
            <h2 className="text-xl font-semibold text-gray-900">{t.notificationCategories}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Purchases */}
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <ShoppingCartIcon className="w-5 h-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-900">{t.purchases}</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationSettings?.categories?.purchases || false}
                  onChange={(e) => handleCategoryChange('purchases', e.target.checked)}
                  disabled={!isEditing}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>

            {/* Mortality / Deaths */}
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <HeartIcon className="w-5 h-5 text-red-500" />
                <span className="text-sm font-medium text-gray-900">{t.mortalityDeaths}</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationSettings?.categories?.mortalityDeaths || false}
                  onChange={(e) => handleCategoryChange('mortalityDeaths', e.target.checked)}
                  disabled={!isEditing}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>

            {/* Transfers */}
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <ArrowPathIcon className="w-5 h-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-900">{t.transfers}</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationSettings?.categories?.transfers || false}
                  onChange={(e) => handleCategoryChange('transfers', e.target.checked)}
                  disabled={!isEditing}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>

            {/* Egg Production */}
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <CircleStackIcon className="w-5 h-5 text-yellow-500" />
                <span className="text-sm font-medium text-gray-900">{t.eggProduction}</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationSettings?.categories?.eggProduction || false}
                  onChange={(e) => handleCategoryChange('eggProduction', e.target.checked)}
                  disabled={!isEditing}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>

            {/* Sales */}
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <CurrencyDollarIcon className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium text-gray-900">{t.sales}</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationSettings?.categories?.sales || false}
                  onChange={(e) => handleCategoryChange('sales', e.target.checked)}
                  disabled={!isEditing}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>

            {/* Expenses */}
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <ReceiptPercentIcon className="w-5 h-5 text-orange-500" />
                <span className="text-sm font-medium text-gray-900">{t.expenses}</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationSettings?.categories?.expenses || false}
                  onChange={(e) => handleCategoryChange('expenses', e.target.checked)}
                  disabled={!isEditing}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>

            {/* Payments */}
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <CreditCardIcon className="w-5 h-5 text-blue-500" />
                <span className="text-sm font-medium text-gray-900">{t.payments}</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationSettings?.categories?.payments || false}
                  onChange={(e) => handleCategoryChange('payments', e.target.checked)}
                  disabled={!isEditing}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>

            {/* System Updates / Alerts */}
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <ExclamationTriangleIcon className="w-5 h-5 text-red-500" />
                <span className="text-sm font-medium text-gray-900">{t.systemUpdatesAlerts}</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationSettings?.categories?.systemUpdatesAlerts || false}
                  onChange={(e) => handleCategoryChange('systemUpdatesAlerts', e.target.checked)}
                  disabled={!isEditing}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Delivery Preferences Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <ClockIcon className="w-6 h-6 text-teal-600" />
            <h2 className="text-xl font-semibold text-gray-900">{t.deliveryPreferences}</h2>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-gray-600 mb-4">
              Choose how you want to receive your notifications
            </p>

            <div className="space-y-3">
              <label className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="deliveryPreference"
                  value="immediate"
                  checked={notificationSettings?.deliveryPreference === 'immediate'}
                  onChange={(e) => handleDeliveryPreferenceChange(e.target.value as 'immediate' | 'daily' | 'weekly')}
                  disabled={!isEditing}
                  className="w-4 h-4 text-teal-600 border-gray-300 focus:ring-teal-500"
                />
                <div>
                  <p className="text-sm font-medium text-gray-900">{t.immediate}</p>
                  <p className="text-xs text-gray-500">Receive notifications as they happen</p>
                </div>
              </label>

              <label className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="deliveryPreference"
                  value="daily"
                  checked={notificationSettings?.deliveryPreference === 'daily'}
                  onChange={(e) => handleDeliveryPreferenceChange(e.target.value as 'immediate' | 'daily' | 'weekly')}
                  disabled={!isEditing}
                  className="w-4 h-4 text-teal-600 border-gray-300 focus:ring-teal-500"
                />
                <div>
                  <p className="text-sm font-medium text-gray-900">{t.dailySummary}</p>
                  <p className="text-xs text-gray-500">Receive a daily digest of all notifications</p>
                </div>
              </label>

              <label className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="deliveryPreference"
                  value="weekly"
                  checked={notificationSettings?.deliveryPreference === 'weekly'}
                  onChange={(e) => handleDeliveryPreferenceChange(e.target.value as 'immediate' | 'daily' | 'weekly')}
                  disabled={!isEditing}
                  className="w-4 h-4 text-teal-600 border-gray-300 focus:ring-teal-500"
                />
                <div>
                  <p className="text-sm font-medium text-gray-900">{t.weeklySummary}</p>
                  <p className="text-xs text-gray-500">Receive a weekly summary of all notifications</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Test Notifications Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <BellIcon className="w-6 h-6 text-teal-600" />
            <h2 className="text-xl font-semibold text-gray-900">Test Notifications</h2>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-gray-600 mb-4">
              Test the notification system to see how it works with your current settings
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => {
                  addNotification({
                    title: 'Test Notification',
                    message: 'This is a test notification to verify the bell icon counter.',
                    type: 'info'
                  });
                  showToast('success', 'Test notification sent!');
                }}
                className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                <BellIcon className="w-5 h-5 mr-2 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Send Test Notification</span>
              </button>

              <button
                onClick={() => {
                  addNotification({
                    title: 'System Alert',
                    message: 'This is a system alert notification.',
                    type: 'warning'
                  });
                  showToast('success', 'System alert sent!');
                }}
                className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                <ExclamationTriangleIcon className="w-5 h-5 mr-2 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Send System Alert</span>
              </button>
            </div>

            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> If "In-app Notifications" is turned OFF, the bell icon counter will not increment when you send test notifications.
                Turn it ON to see the counter work normally.
              </p>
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
                <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
              ) : (
                <XCircleIcon className="h-5 w-5 text-red-500 mr-2" />
              )}
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}