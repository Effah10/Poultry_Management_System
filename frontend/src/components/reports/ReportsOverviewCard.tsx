'use client';

import { ArrowRightIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

interface ReportsOverviewCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  primaryMetric: {
    value: string;
    label: string;
  };
  secondaryMetric?: {
    value: string;
    label: string;
  };
  href: string;
  color: 'blue' | 'green' | 'orange' | 'red' | 'purple' | 'teal';
  isLoading?: boolean;
}

const colorClasses = {
  blue: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    icon: 'bg-blue-100 text-blue-600',
    text: 'text-blue-900',
    accent: 'text-blue-600'
  },
  green: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    icon: 'bg-green-100 text-green-600',
    text: 'text-green-900',
    accent: 'text-green-600'
  },
  orange: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    icon: 'bg-orange-100 text-orange-600',
    text: 'text-orange-900',
    accent: 'text-orange-600'
  },
  red: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    icon: 'bg-red-100 text-red-600',
    text: 'text-red-900',
    accent: 'text-red-600'
  },
  purple: {
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    icon: 'bg-purple-100 text-purple-600',
    text: 'text-purple-900',
    accent: 'text-purple-600'
  },
  teal: {
    bg: 'bg-teal-50',
    border: 'border-teal-200',
    icon: 'bg-teal-100 text-teal-600',
    text: 'text-teal-900',
    accent: 'text-teal-600'
  }
};

export default function ReportsOverviewCard({
  title,
  description,
  icon,
  primaryMetric,
  secondaryMetric,
  href,
  color,
  isLoading = false
}: ReportsOverviewCardProps) {
  const colors = colorClasses[color];

  return (
    <Link href={href} className="block group">
      <div className={`
        ${colors.bg} ${colors.border} ${colors.text}
        rounded-lg border-2 p-6 shadow-sm hover:shadow-lg 
        transition-all duration-200 hover:-translate-y-1
        group-hover:border-opacity-60
      `}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`p-3 rounded-full ${colors.icon}`}>
              {icon}
            </div>
            <div>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="text-sm opacity-75">{description}</p>
            </div>
          </div>
          <ArrowRightIcon className="w-5 h-5 opacity-50 group-hover:opacity-100 transition-opacity" />
        </div>

        {/* Metrics */}
        <div className="space-y-3">
          {isLoading ? (
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4"></div>
            </div>
          ) : (
            <>
              {/* Primary Metric */}
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold">{primaryMetric.value}</span>
                <span className={`text-sm font-medium ${colors.accent}`}>
                  {primaryMetric.label}
                </span>
              </div>

              {/* Secondary Metric */}
              {secondaryMetric && (
                <div className="flex items-baseline justify-between">
                  <span className="text-lg font-semibold">{secondaryMetric.value}</span>
                  <span className={`text-sm ${colors.accent} opacity-75`}>
                    {secondaryMetric.label}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Action */}
        <div className="mt-4 pt-4 border-t border-current border-opacity-20">
          <span className={`text-sm font-medium ${colors.accent} group-hover:underline`}>
            View Full Report →
          </span>
        </div>
      </div>
    </Link>
  );
}
