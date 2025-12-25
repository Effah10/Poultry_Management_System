'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../components/AuthProvider';
import Link from 'next/link';
import { 
  ChartBarIcon, 
  UsersIcon, 
  CurrencyDollarIcon, 
  ExclamationTriangleIcon,
  BuildingOfficeIcon,
  BeakerIcon,
  CogIcon,
  DocumentIcon
} from '@heroicons/react/24/outline';

export default function Home() {
  const { authState, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && authState.isAuthenticated) {
      router.push('/dashboard');
    }
  }, [authState.isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (authState.isAuthenticated) {
    return null; // Will redirect to dashboard
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="text-3xl mr-3">🐓</div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Poultry Management System</h1>
                <p className="text-sm text-gray-600">Comprehensive farm management solution</p>
              </div>
            </div>
            <Link 
              href="/login"
              className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Manage Your Poultry Farm Efficiently
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Track livestock, monitor health, manage expenses, and generate reports 
            all in one comprehensive platform designed for modern poultry farming.
          </p>
          <div className="mt-8">
            <Link 
              href="/login"
              className="bg-teal-600 text-white px-8 py-3 rounded-md hover:bg-teal-700 transition-colors text-lg font-medium"
            >
              Get Started
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {/* Livestock Management */}
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <UsersIcon className="w-12 h-12 text-teal-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Livestock Management</h3>
            <p className="text-gray-600">
              Track individual animals, monitor health status, and manage breeding programs.
            </p>
          </div>

          {/* Financial Tracking */}
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <CurrencyDollarIcon className="w-12 h-12 text-green-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Financial Tracking</h3>
            <p className="text-gray-600">
              Monitor expenses, track sales, and analyze profitability with detailed reports.
            </p>
          </div>

          {/* Health & Vaccines */}
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <BeakerIcon className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Health & Vaccines</h3>
            <p className="text-gray-600">
              Schedule vaccinations, track health records, and monitor disease outbreaks.
            </p>
          </div>

          {/* Analytics */}
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <ChartBarIcon className="w-12 h-12 text-purple-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Analytics & Reports</h3>
            <p className="text-gray-600">
              Generate comprehensive reports and gain insights into farm performance.
            </p>
          </div>
        </div>

        {/* Key Features */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Key Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-3">Farm Operations</h4>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-center">
                  <BuildingOfficeIcon className="w-5 h-5 text-teal-600 mr-2" />
                  Shed and facility management
                </li>
                <li className="flex items-center">
                  <UsersIcon className="w-5 h-5 text-teal-600 mr-2" />
                  Livestock tracking and monitoring
                </li>
                <li className="flex items-center">
                  <BeakerIcon className="w-5 h-5 text-teal-600 mr-2" />
                  Health and vaccination records
                </li>
                <li className="flex items-center">
                  <CogIcon className="w-5 h-5 text-teal-600 mr-2" />
                  Production and sales tracking
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-3">Business Intelligence</h4>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-center">
                  <CurrencyDollarIcon className="w-5 h-5 text-green-600 mr-2" />
                  Expense and revenue tracking
                </li>
                <li className="flex items-center">
                  <ChartBarIcon className="w-5 h-5 text-green-600 mr-2" />
                  Performance analytics
                </li>
                <li className="flex items-center">
                  <DocumentIcon className="w-5 h-5 text-green-600 mr-2" />
                  Comprehensive reporting
                </li>
                <li className="flex items-center">
                  <ExclamationTriangleIcon className="w-5 h-5 text-green-600 mr-2" />
                  Alert and notification system
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center items-center mb-4">
              <div className="text-2xl mr-2">🐓</div>
              <h3 className="text-xl font-bold">Poultry Management System</h3>
            </div>
            <p className="text-gray-400">
              © 2025 Poultry Management System. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
