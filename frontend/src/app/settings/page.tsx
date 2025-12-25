'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../components/AuthProvider';
import DashboardLayout from '../../components/DashboardLayout';
import { CogIcon, BellIcon, ShieldCheckIcon, UserIcon, PaintBrushIcon, ServerStackIcon, DocumentArrowDownIcon } from '@heroicons/react/24/outline';

export default function SettingsPage() {
  const { authState, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !authState.isAuthenticated) {
      router.push('/login');
    }
  }, [authState.isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (!authState.isAuthenticated) {
    return null; // Will redirect to login
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-2">Manage your system preferences and configurations</p>
        </div>

        {/* Settings Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <button
            onClick={() => router.push('/settings/user-preferences')}
            className="bg-white rounded-lg shadow-md p-6 flex items-start space-x-4 hover:shadow-lg transition-shadow text-left w-full"
          >
            <UserIcon className="w-8 h-8 text-teal-600 flex-shrink-0" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900">User Preferences</h2>
              <p className="text-sm text-gray-600 mt-1">Customize your user experience and profile settings</p>
            </div>
          </button>

          <button
            onClick={() => router.push('/settings/notifications')}
            className="bg-white rounded-lg shadow-md p-6 flex items-start space-x-4 hover:shadow-lg transition-shadow text-left w-full"
          >
            <BellIcon className="w-8 h-8 text-teal-600 flex-shrink-0" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
              <p className="text-sm text-gray-600 mt-1">Configure email and system notifications</p>
            </div>
          </button>

          <button
            onClick={() => router.push('/settings/security')}
            className="bg-white rounded-lg shadow-md p-6 flex items-start space-x-4 hover:shadow-lg transition-shadow text-left w-full"
          >
            <ShieldCheckIcon className="w-8 h-8 text-teal-600 flex-shrink-0" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Security</h2>
              <p className="text-sm text-gray-600 mt-1">Manage security settings and permissions</p>
            </div>
          </button>

          <button
            onClick={() => router.push('/settings/appearance')}
            className="bg-white rounded-lg shadow-md p-6 flex items-start space-x-4 hover:shadow-lg transition-shadow text-left w-full"
          >
            <PaintBrushIcon className="w-8 h-8 text-teal-600 flex-shrink-0" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Appearance</h2>
              <p className="text-sm text-gray-600 mt-1">Customize themes and display preferences</p>
            </div>
          </button>

          <button
            onClick={() => router.push('/settings/system')}
            className="bg-white rounded-lg shadow-md p-6 flex items-start space-x-4 hover:shadow-lg transition-shadow text-left w-full"
          >
            <ServerStackIcon className="w-8 h-8 text-teal-600 flex-shrink-0" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900">System Settings</h2>
              <p className="text-sm text-gray-600 mt-1">Configure system-wide preferences and options</p>
            </div>
          </button>

          <button
            onClick={() => router.push('/settings/data-management')}
            className="bg-white rounded-lg shadow-md p-6 flex items-start space-x-4 hover:shadow-lg transition-shadow text-left w-full"
          >
            <DocumentArrowDownIcon className="w-8 h-8 text-teal-600 flex-shrink-0" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Data Management</h2>
              <p className="text-sm text-gray-600 mt-1">Manage data exports, imports, and backups</p>
            </div>
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
