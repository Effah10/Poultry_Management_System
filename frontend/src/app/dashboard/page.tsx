'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../components/AuthProvider';
import { useTranslation } from '../../hooks/useTranslation';
import DashboardLayout from '../../components/DashboardLayout';
import { 
  PlusIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  EyeIcon,
  BellIcon,
  CalendarIcon,
  ClockIcon,
  CurrencyDollarIcon,
  ShoppingCartIcon,
  ChartBarIcon,
  UserGroupIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  SunIcon,
  MoonIcon,
  FunnelIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface MetricCard {
  title: string; 
  value: string; 
  change: number;
  trend: 'up' | 'down';
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  onClick?: () => void;
}

interface Transaction {
  id: string;
  type: 'sale' | 'purchase' | 'expense';
  description: string;
  amount: number;
  date: string;
  status: 'completed' | 'pending';
}

interface Expense {
  id: string;
  category: string;
  description: string;
  amount: number;
  date: string;
}

interface Notification {
  id: string;
  type: 'warning' | 'info' | 'success' | 'error';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

interface Activity {
  id: string;
  user: string;
  action: string;
  time: string;
  type: 'create' | 'update' | 'delete';
}

export default function DashboardPage() {
  const { authState, isLoading: authLoading } = useAuth();
  const t = useTranslation();
  const router = useRouter();
  
  const [darkMode, setDarkMode] = useState(false);
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'custom'>('today');
  const [customDate, setCustomDate] = useState({ start: '', end: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Sample data - in real app, this would come from API
  const [metrics, setMetrics] = useState<MetricCard[]>([
    {
      title: 'Livestock Purchase Amount',
      value: 'GHS 515,437.00',
      change: 12.5,
      trend: 'up',
      icon: <CurrencyDollarIcon className="w-6 h-6" />,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      onClick: () => router.push('/dashboard/livestock')
    },
    {
      title: 'Total Expenses',
      value: 'GHS 102,823.00',
      change: -8.2,
      trend: 'down',
      icon: <ArrowTrendingDownIcon className="w-6 h-6" />,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      onClick: () => router.push('/dashboard/expenses')
    },
    {
      title: 'Total Sales',
      value: 'GHS 154,250.00',
      change: 15.3,
      trend: 'up',
      icon: <ArrowTrendingUpIcon className="w-6 h-6" />,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      onClick: () => router.push('/dashboard/sales')
    },
    {
      title: 'Product Sales',
      value: 'GHS 154,250.00',
      change: 9.1,
      trend: 'up',
      icon: <ChartBarIcon className="w-6 h-6" />,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      onClick: () => router.push('/dashboard/sales')
    },
    {
      title: 'Today\'s Purchases',
      value: 'GHS 0.00',
      change: 0,
      trend: 'up',
      icon: <ShoppingCartIcon className="w-6 h-6" />,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      onClick: () => router.push('/dashboard/purchases')
    },
    {
      title: 'Today\'s Sales',
      value: 'GHS 0.00',
      change: 0,
      trend: 'up',
      icon: <CurrencyDollarIcon className="w-6 h-6" />,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      onClick: () => router.push('/dashboard/sales')
    },
    {
      title: 'Total Livestock',
      value: '35,958',
      change: 5.2,
      trend: 'up',
      icon: <UserGroupIcon className="w-6 h-6" />,
      color: 'text-teal-600',
      bgColor: 'bg-teal-50',
      onClick: () => router.push('/dashboard/livestock')
    },
    {
      title: 'New Livestock Today',
      value: '0',
      change: -100,
      trend: 'down',
      icon: <PlusIcon className="w-6 h-6" />,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      onClick: () => router.push('/dashboard/livestock')
    }
  ]);

  const [incomeExpenseData] = useState([
    { name: 'Jan', income: 120000, expense: 80000 },
    { name: 'Feb', income: 150000, expense: 95000 },
    { name: 'Mar', income: 180000, expense: 110000 },
    { name: 'Apr', income: 200000, expense: 120000 },
    { name: 'May', income: 220000, expense: 130000 },
    { name: 'Jun', income: 250000, expense: 140000 }
  ]);

  const [livestockData] = useState([
    { name: 'Purchase', value: 36458, color: '#3B82F6' },
    { name: 'Sale', value: 500, color: '#10B981' },
    { name: 'Death', value: 200, color: '#EF4444' },
    { name: 'Transfer', value: 1000, color: '#F59E0B' }
  ]);

  const [feedVaccineData] = useState([
    { name: 'Jan', feed: 5000, vaccine: 2000 },
    { name: 'Feb', feed: 5500, vaccine: 2200 },
    { name: 'Mar', feed: 6000, vaccine: 2400 },
    { name: 'Apr', feed: 6500, vaccine: 2600 },
    { name: 'May', feed: 7000, vaccine: 2800 },
    { name: 'Jun', feed: 7500, vaccine: 3000 }
  ]);

  const [recentTransactions] = useState<Transaction[]>([
    { id: '1', type: 'sale', description: 'Egg Sale - Batch A', amount: 2500, date: '2024-01-15', status: 'completed' },
    { id: '2', type: 'purchase', description: 'Feed Purchase', amount: 1200, date: '2024-01-14', status: 'completed' },
    { id: '3', type: 'expense', description: 'Vaccine Cost', amount: 800, date: '2024-01-13', status: 'completed' },
    { id: '4', type: 'sale', description: 'Chicken Sale', amount: 3200, date: '2024-01-12', status: 'pending' },
    { id: '5', type: 'purchase', description: 'New Livestock', amount: 5000, date: '2024-01-11', status: 'completed' }
  ]);

  const [topExpenses] = useState<Expense[]>([
    { id: '1', category: 'Feed', description: 'Premium Feed Mix', amount: 15000, date: '2024-01-15' },
    { id: '2', category: 'Vaccine', description: 'Poultry Vaccination', amount: 8000, date: '2024-01-14' },
    { id: '3', category: 'Equipment', description: 'Watering System', amount: 12000, date: '2024-01-13' },
    { id: '4', category: 'Maintenance', description: 'Shed Repair', amount: 6000, date: '2024-01-12' },
    { id: '5', category: 'Utilities', description: 'Electricity Bill', amount: 4000, date: '2024-01-11' }
  ]);

  const [notifications] = useState<Notification[]>([
    { id: '1', type: 'warning', title: 'Low Stock Alert', message: 'Feed stock is running low (15% remaining)', time: '2 hours ago', read: false },
    { id: '2', type: 'info', title: 'Vaccination Due', message: 'Batch A chickens need vaccination tomorrow', time: '4 hours ago', read: false },
    { id: '3', type: 'success', title: 'Payment Received', message: 'Payment of GHS 2,500 received from client', time: '6 hours ago', read: true },
    { id: '4', type: 'error', title: 'System Alert', message: 'Temperature sensor offline in Shed 2', time: '8 hours ago', read: false },
    { id: '5', type: 'info', title: 'Maintenance Due', message: 'Monthly equipment check scheduled', time: '1 day ago', read: true }
  ]);

  const [activities] = useState<Activity[]>([
    { id: '1', user: 'Admin', action: 'Added new livestock batch', time: '2 hours ago', type: 'create' },
    { id: '2', user: 'Staff', action: 'Updated feed inventory', time: '4 hours ago', type: 'update' },
    { id: '3', user: 'Admin', action: 'Recorded new sale', time: '6 hours ago', type: 'create' },
    { id: '4', user: 'Staff', action: 'Updated vaccination records', time: '8 hours ago', type: 'update' },
    { id: '5', user: 'Admin', action: 'Deleted expired feed record', time: '1 day ago', type: 'delete' }
  ]);

  useEffect(() => {
    if (!authLoading && !authState.isAuthenticated) {
      router.push('/login');
    }
  }, [authState.isAuthenticated, authLoading, router]);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const handleDateRangeChange = (range: 'today' | 'week' | 'month' | 'custom') => {
    setDateRange(range);
    showToast('info', `Date range updated to ${range}`);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      showToast('success', 'Dashboard data refreshed');
    }, 1000);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    showToast('info', `Switched to ${!darkMode ? 'dark' : 'light'} mode`);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'warning': return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />;
      case 'error': return <ExclamationTriangleIcon className="w-5 h-5 text-red-500" />;
      case 'success': return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      default: return <InformationCircleIcon className="w-5 h-5 text-blue-500" />;
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'create': return <PlusIcon className="w-4 h-4 text-green-500" />;
      case 'update': return <ArrowUpIcon className="w-4 h-4 text-blue-500" />;
      case 'delete': return <ArrowDownIcon className="w-4 h-4 text-red-500" />;
      default: return <InformationCircleIcon className="w-4 h-4 text-gray-500" />;
    }
  };

  if (authLoading || isLoading) {
  return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
      </div>
    </div>
  );
}

  if (!authState.isAuthenticated) {
    return null;
  }

  return (
    <DashboardLayout>
      <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="w-full px-2 sm:px-4 lg:px-6 py-6">
          {/* Header Section */}
          <div className={`mb-8 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <div className="mb-4 lg:mb-0">
                <h1 className="text-3xl font-bold">
                  Welcome back, {authState.user?.name || 'Admin'}! 👋
                </h1>
                <p className="text-lg mt-2 flex items-center">
                  <CalendarIcon className="w-5 h-5 mr-2" />
                  {new Date().toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                  <ClockIcon className="w-5 h-5 ml-4 mr-2" />
                  {new Date().toLocaleTimeString()}
                </p>
              </div>
              
              <div className="flex flex-wrap items-center gap-3">
                {/* Quick Action Buttons */}
                <button
                  onClick={() => router.push('/dashboard/livestock')}
                  className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                >
                  <PlusIcon className="w-4 h-4 mr-2" />
                  Add Livestock
                </button>
                <button
                  onClick={() => router.push('/dashboard/expenses')}
                  className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <PlusIcon className="w-4 h-4 mr-2" />
                  Record Expense
                </button>
                <button
                  onClick={() => router.push('/dashboard/sales')}
                  className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <PlusIcon className="w-4 h-4 mr-2" />
                  New Sale
                </button>
                
                {/* Theme Toggle */}
                <button
                  onClick={toggleDarkMode}
                  className={`p-2 rounded-lg transition-colors ${
                    darkMode 
                      ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {darkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Date Range Filter */}
          <div className={`mb-6 p-6 rounded-xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className="flex flex-wrap items-center justify-between">
              <div className="flex items-center space-x-4 mb-4 lg:mb-0">
                <FunnelIcon className="w-5 h-5 text-gray-500" />
                <span className="font-medium">Date Range:</span>
                <div className="flex space-x-2">
                  {['today', 'week', 'month'].map((range) => (
                    <button
                      key={range}
                      onClick={() => handleDateRangeChange(range as any)}
                      className={`px-3 py-1 rounded-md text-sm transition-colors ${
                        dateRange === range
                          ? 'bg-teal-600 text-white'
                          : darkMode
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {range.charAt(0).toUpperCase() + range.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              
              <button
                onClick={handleRefresh}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <ArrowPathIcon className="w-4 h-4 mr-2" />
                Refresh Data
              </button>
            </div>
      </div>
      
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4 mb-8">
            {metrics.map((metric, index) => (
              <div
                key={index}
                onClick={metric.onClick}
                className={`p-6 rounded-xl shadow-sm transition-all duration-200 hover:shadow-lg hover:scale-105 cursor-pointer border ${
                  darkMode ? 'bg-gray-800 hover:bg-gray-700 border-gray-700' : 'bg-white hover:bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg ${metric.bgColor}`}>
                    <div className={metric.color}>
                      {metric.icon}
                    </div>
                  </div>
                  <div className="flex items-center">
                    {metric.trend === 'up' ? (
                      <ArrowUpIcon className="w-4 h-4 text-green-500 mr-1" />
                    ) : (
                      <ArrowDownIcon className="w-4 h-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm font-medium ${
                      metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {Math.abs(metric.change)}%
                    </span>
                  </div>
                </div>
                <h3 className={`text-sm font-medium mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {metric.title}
                </h3>
                <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {metric.value}
                </p>
              </div>
            ))}
      </div>
      
      {/* Charts Section */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
            {/* Income vs Expense Chart */}
            <div className={`p-6 rounded-xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Income vs Expense Trend
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={incomeExpenseData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#E5E7EB'} />
                  <XAxis dataKey="name" stroke={darkMode ? '#9CA3AF' : '#6B7280'} />
                  <YAxis stroke={darkMode ? '#9CA3AF' : '#6B7280'} />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: darkMode ? '#1F2937' : '#FFFFFF',
                      border: darkMode ? '1px solid #374151' : '1px solid #E5E7EB',
                      borderRadius: '8px'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    stackId="1"
                    stroke="#10B981"
                    fill="#10B981"
                    fillOpacity={0.6}
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    stackId="1"
                    stroke="#EF4444"
                    fill="#EF4444"
                    fillOpacity={0.6}
                  />
                </AreaChart>
              </ResponsiveContainer>
      </div>
      
            {/* Livestock Stock Breakdown */}
            <div className={`p-6 rounded-xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Livestock Stock Breakdown
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={livestockData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#E5E7EB'} />
                  <XAxis dataKey="name" stroke={darkMode ? '#9CA3AF' : '#6B7280'} />
                  <YAxis stroke={darkMode ? '#9CA3AF' : '#6B7280'} />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: darkMode ? '#1F2937' : '#FFFFFF',
                      border: darkMode ? '1px solid #374151' : '1px solid #E5E7EB',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="value" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Feed & Vaccine Usage Trend */}
          <div className={`p-6 rounded-lg shadow-sm mb-8 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Feed & Vaccine Usage Trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={feedVaccineData}>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#E5E7EB'} />
                <XAxis dataKey="name" stroke={darkMode ? '#9CA3AF' : '#6B7280'} />
                <YAxis stroke={darkMode ? '#9CA3AF' : '#6B7280'} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: darkMode ? '#1F2937' : '#FFFFFF',
                    border: darkMode ? '1px solid #374151' : '1px solid #E5E7EB',
                    borderRadius: '8px'
                  }}
                />
                <Line type="monotone" dataKey="feed" stroke="#F59E0B" strokeWidth={2} />
                <Line type="monotone" dataKey="vaccine" stroke="#8B5CF6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Interactive Tables & Widgets */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
            {/* Recent Transactions */}
            <div className={`p-6 rounded-xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Recent Transactions
              </h3>
              <div className="space-y-3">
                {recentTransactions.map((transaction) => (
                  <div key={transaction.id} className={`p-4 rounded-lg border transition-all duration-200 hover:shadow-md ${
                    darkMode ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' : 'bg-gray-50 border-gray-200 hover:bg-white'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                          {transaction.description}
                        </p>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          {transaction.date}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          transaction.type === 'sale' ? 'text-green-600' : 
                          transaction.type === 'purchase' ? 'text-blue-600' : 'text-red-600'
                        }`}>
                          GHS {transaction.amount.toLocaleString()}
                        </p>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          transaction.status === 'completed' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {transaction.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top 5 Expenses */}
            <div className={`p-6 rounded-xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Top 5 Expenses
              </h3>
              <div className="space-y-3">
                {topExpenses.map((expense) => (
                  <div key={expense.id} className={`p-4 rounded-lg border transition-all duration-200 hover:shadow-md ${
                    darkMode ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' : 'bg-gray-50 border-gray-200 hover:bg-white'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                          {expense.description}
                        </p>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          {expense.category} • {expense.date}
                        </p>
                      </div>
                      <p className="text-red-600 font-semibold">
                        GHS {expense.amount.toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
          </div>
        </div>
        
          {/* Notifications & Activity Log */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* System Notifications */}
            <div className={`p-6 rounded-xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                System Notifications
              </h3>
          <div className="space-y-3">
                {notifications.map((notification) => (
                  <div key={notification.id} className={`p-4 rounded-lg border transition-all duration-200 hover:shadow-md ${
                    darkMode ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' : 'bg-gray-50 border-gray-200 hover:bg-white'
                  } ${!notification.read ? 'ring-2 ring-blue-500' : ''}`}>
                    <div className="flex items-start space-x-3">
                      {getNotificationIcon(notification.type)}
                      <div className="flex-1">
                        <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                          {notification.title}
                        </p>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          {notification.message}
                        </p>
                        <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                          {notification.time}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity Log */}
            <div className={`p-6 rounded-xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Recent Activity
              </h3>
              <div className="space-y-3">
                {activities.map((activity) => (
                  <div key={activity.id} className={`p-4 rounded-lg border transition-all duration-200 hover:shadow-md ${
                    darkMode ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' : 'bg-gray-50 border-gray-200 hover:bg-white'
                  }`}>
                    <div className="flex items-start space-x-3">
                      {getActivityIcon(activity.type)}
                      <div className="flex-1">
                        <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                          {activity.user}
                        </p>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          {activity.action}
                        </p>
                        <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                          {activity.time}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
            </div>
          </div>
        </div>
        
        {/* Toast Notification */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
            toast.type === 'success' 
              ? 'bg-green-100 text-green-800 border border-green-200' 
              : toast.type === 'error'
              ? 'bg-red-100 text-red-800 border border-red-200'
              : 'bg-blue-100 text-blue-800 border border-blue-200'
          }`}>
            <div className="flex items-center">
              {toast.type === 'success' ? (
                <CheckCircleIcon className="w-5 h-5 mr-2" />
              ) : toast.type === 'error' ? (
                <ExclamationTriangleIcon className="w-5 h-5 mr-2" />
              ) : (
                <InformationCircleIcon className="w-5 h-5 mr-2" />
              )}
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}