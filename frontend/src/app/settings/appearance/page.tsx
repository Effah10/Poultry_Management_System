'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../components/AuthProvider';
import DashboardLayout from '../../../components/DashboardLayout';
import { 
  ArrowLeftIcon,
  PaintBrushIcon,
  SunIcon,
  MoonIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

export default function AppearancePage() {
  const { authState, isLoading } = useAuth();
  const router = useRouter();
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (!isLoading && !authState.isAuthenticated) {
      router.push('/login');
    }
  }, [authState.isAuthenticated, isLoading, router]);

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    showToast('success', `Theme changed to ${newTheme}`);
  };

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading appearance settings...</p>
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
          <button
            onClick={() => router.push('/settings')}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mb-4"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            Back to Settings
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Appearance</h1>
          <p className="text-gray-600 mt-2">Customize the look and feel of your dashboard</p>
        </div>

        {/* Theme Settings */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <PaintBrushIcon className="w-6 h-6 text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900">Theme</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Light Theme */}
            <div
              onClick={() => handleThemeChange('light')}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                theme === 'light'
                  ? 'border-teal-500 bg-teal-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-3 mb-2">
                <SunIcon className="w-5 h-5 text-gray-400" />
                <span className="font-medium text-gray-900">Light</span>
              </div>
              <p className="text-sm text-gray-500">Clean and bright interface</p>
            </div>

            {/* Dark Theme */}
            <div
              onClick={() => handleThemeChange('dark')}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                theme === 'dark'
                  ? 'border-teal-500 bg-teal-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-3 mb-2">
                <MoonIcon className="w-5 h-5 text-gray-400" />
                <span className="font-medium text-gray-900">Dark</span>
              </div>
              <p className="text-sm text-gray-500">Easy on the eyes in low light</p>
            </div>

            {/* System Theme */}
            <div
              onClick={() => handleThemeChange('system')}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                theme === 'system'
                  ? 'border-teal-500 bg-teal-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-3 mb-2">
                <div className="w-5 h-5 bg-gray-400 rounded"></div>
                <span className="font-medium text-gray-900">System</span>
              </div>
              <p className="text-sm text-gray-500">Follows your system preference</p>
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
                <XMarkIcon className="w-5 h-5 mr-2" />
              )}
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
