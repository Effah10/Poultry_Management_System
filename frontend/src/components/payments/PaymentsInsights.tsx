'use client';

import { Payment, PaymentInsight } from '../../types/payments';

interface PaymentsInsightsProps {
  payments: Payment[];
}

export default function PaymentsInsights({ payments }: PaymentsInsightsProps) {
  // Calculate insights by source
  const paymentsBySource = payments.reduce((acc, payment) => {
    acc[payment.source] = (acc[payment.source] || 0) + payment.amount;
    return acc;
  }, {} as Record<string, number>);

  // Calculate insights by payment method
  const paymentsByMethod = payments.reduce((acc, payment) => {
    acc[payment.paymentMethod] = (acc[payment.paymentMethod] || 0) + payment.amount;
    return acc;
  }, {} as Record<string, number>);

  // Calculate daily payments for the last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return date.toISOString().split('T')[0];
  }).reverse();

  const dailyPayments: PaymentInsight[] = last7Days.map(date => {
    const dayPayments = payments.filter(payment => payment.date === date);
    const totalAmount = dayPayments.reduce((sum, payment) => sum + payment.amount, 0);
    return {
      period: new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      amount: totalAmount,
      count: dayPayments.length
    };
  });

  const totalAmount = payments.reduce((sum, payment) => sum + payment.amount, 0);

  const sourceInsights = Object.entries(paymentsBySource)
    .map(([source, amount]) => ({
      category: source,
      amount,
      percentage: totalAmount > 0 ? (amount / totalAmount) * 100 : 0,
      color: getSourceColor(source)
    }))
    .sort((a, b) => b.amount - a.amount);

  const methodInsights = Object.entries(paymentsByMethod)
    .map(([method, amount]) => ({
      category: method,
      amount,
      percentage: totalAmount > 0 ? (amount / totalAmount) * 100 : 0,
      color: getMethodColor(method)
    }))
    .sort((a, b) => b.amount - a.amount);

  function getSourceColor(source: string): string {
    const colors: Record<string, string> = {
      'Sales': '#10b981', // green
      'Services': '#3b82f6', // blue
      'Other': '#8b5cf6' // purple
    };
    return colors[source] || '#6b7280';
  }

  function getMethodColor(method: string): string {
    const colors: Record<string, string> = {
      'Cash': '#10b981', // green
      'Mobile Money': '#f59e0b', // yellow
      'Bank Transfer': '#3b82f6', // blue
      'Cheque': '#8b5cf6', // purple
      'Other': '#6b7280' // gray
    };
    return colors[method] || '#6b7280';
  }

  if (payments.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Payment Insights</h3>
        </div>
        <div className="text-center text-gray-500 py-8">
          <p>No payment data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Payments by Source */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Payments by Source</h3>
          <span className="text-sm text-gray-500">Total: GHS {totalAmount.toLocaleString()}</span>
        </div>
        
        <div className="space-y-3">
          {sourceInsights.map((insight, index) => (
            <div key={insight.category} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700">{insight.category}</span>
                <span className="text-gray-600">
                  GHS {insight.amount.toLocaleString()} ({insight.percentage.toFixed(1)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 relative overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: `${insight.percentage}%`,
                    backgroundColor: insight.color
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payments by Method */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Payments by Method</h3>
          <span className="text-sm text-gray-500">Total: GHS {totalAmount.toLocaleString()}</span>
        </div>
        
        <div className="space-y-3">
          {methodInsights.map((insight, index) => (
            <div key={insight.category} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700">{insight.category}</span>
                <span className="text-gray-600">
                  GHS {insight.amount.toLocaleString()} ({insight.percentage.toFixed(1)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 relative overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: `${insight.percentage}%`,
                    backgroundColor: insight.color
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Payments (Last 7 Days) */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Daily Payments</h3>
          <span className="text-sm text-gray-500">Last 7 days</span>
        </div>
        
        <div className="space-y-3">
          {dailyPayments.map((insight, index) => (
            <div key={insight.period} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700">{insight.period}</span>
                <span className="text-gray-600">
                  GHS {insight.amount.toLocaleString()} ({insight.count} payments)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 relative overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: `${insight.amount > 0 ? Math.min((insight.amount / Math.max(...dailyPayments.map(d => d.amount))) * 100, 100) : 0}%`,
                    backgroundColor: '#10b981'
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
