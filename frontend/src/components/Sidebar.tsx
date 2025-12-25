'use client';

import { usePathname } from 'next/navigation';
import { 
  HomeIcon, 
  UsersIcon, 
  CogIcon,
  ChartBarIcon,
  DocumentTextIcon,
  ShoppingCartIcon,
  BuildingOfficeIcon,
  BeakerIcon,
  ChartBarIcon as FoodIcon,
  CurrencyDollarIcon,
  EyeIcon,
  CreditCardIcon,
  ExclamationTriangleIcon,
  DocumentChartBarIcon,
  BanknotesIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowsRightLeftIcon,
  BellIcon
} from '@heroicons/react/24/outline';
import SidebarItem from './SidebarItem';
import SidebarGroup from './SidebarGroup';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export default function Sidebar({ isOpen, onClose, isCollapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();
  
  // Navigation data structure
  const navigationData = {
    mainItems: [
      {
        name: 'Dashboard',
        icon: HomeIcon,
        href: '/dashboard',
        isActive: pathname === '/dashboard'
      },
      {
        name: 'Livestock',
        icon: UsersIcon,
        href: '/dashboard/livestock',
        isActive: pathname === '/dashboard/livestock'
      },
    ],
    groups: [
      {
        name: 'Sheds',
        icon: BuildingOfficeIcon,
        subItems: [
          { name: 'Shed List', icon: BuildingOfficeIcon, href: '/dashboard/sheds' },
          { name: 'Death List', icon: ExclamationTriangleIcon, href: '/dashboard/sheds/death-list' },
          { name: 'Transfer List', icon: ArrowsRightLeftIcon, href: '/dashboard/sheds/transfer-list' }
        ]
      },
      {
        name: 'Production',
        icon: ChartBarIcon,
        subItems: [
          { name: 'Egg Production', icon: ChartBarIcon, href: '/dashboard/egg-production' },
          { name: 'Mortality Tracking', icon: ExclamationTriangleIcon, href: '/dashboard/mortality' }
        ]
      },
      {
        name: 'Food & Health',
        icon: FoodIcon,
        subItems: [
          { name: 'Food Inventory', icon: FoodIcon, href: '/dashboard/food' },
          { name: 'Usage Log', icon: ChartBarIcon, href: '/dashboard/food/usage-log' },
          { name: 'Vaccines', icon: BeakerIcon, href: '/dashboard/vaccines' }
        ]
      },
      {
        name: 'Operations',
        icon: CogIcon,
        subItems: [
          { name: 'Purchases', icon: ShoppingCartIcon, href: '/dashboard/purchases' },
          { name: 'Sales', icon: CurrencyDollarIcon, href: '/dashboard/sales' },
          { name: 'Expenses', icon: EyeIcon, href: '/dashboard/expenses' },
          { name: 'Payments', icon: CreditCardIcon, href: '/dashboard/payments' }
        ]
      },
      {
        name: 'Reports',
        icon: DocumentTextIcon,
        subItems: [
          { name: 'Stock Report', icon: DocumentChartBarIcon, href: '/dashboard/reports/stock' },
          { name: 'Sales Report', icon: BanknotesIcon, href: '/dashboard/reports/sales' },
          { name: 'Expense Report', icon: EyeIcon, href: '/dashboard/reports/expenses' },
          { name: 'Mortality Report', icon: ExclamationTriangleIcon, href: '/dashboard/reports/mortality' }
        ]
      }
    ]
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 bg-gray-900 transform transition-all duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:inset-0
        ${isCollapsed ? 'w-16' : 'w-64'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo/Brand with Toggle Button */}
          <div className="flex items-center justify-between h-16 px-4 bg-gray-800">
            {!isCollapsed && <h1 className="text-xl font-bold text-white">Poultry System</h1>}
            <button
              onClick={onToggleCollapse}
              className="p-2 rounded-md text-gray-300 hover:text-white hover:bg-gray-700 transition-colors"
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <ChevronRightIcon className="w-5 h-5" />
              ) : (
                <ChevronLeftIcon className="w-5 h-5" />
              )}
            </button>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {/* Main Items */}
            {navigationData.mainItems.map((item) => (
              <SidebarItem
                key={item.name}
                name={item.name}
                icon={item.icon}
                href={item.href}
                isActive={item.isActive}
                isCollapsed={isCollapsed}
              />
            ))}

            {/* Group Items */}
            {navigationData.groups.map((group) => (
              <SidebarGroup
                key={group.name}
                name={group.name}
                icon={group.icon}
                subItems={group.subItems}
                isCollapsed={isCollapsed}
                defaultOpen={false}
                mainHref={group.name === 'Reports' ? '/dashboard/reports' : undefined}
              />
            ))}
          </nav>

          {/* Settings Button - Pinned at Bottom */}
          <div className="p-4 border-t border-gray-700">
            <div className="flex justify-center">
              <button
                onClick={() => window.location.href = '/settings'}
                className={`
                  w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200
                  ${pathname === '/settings' 
                    ? 'bg-teal-600 text-white shadow-lg' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white'
                  }
                  ${isCollapsed ? 'mx-auto' : 'w-10 h-10'}
                `}
                title="Settings"
              >
                <CogIcon className="w-5 h-5" />
              </button>
            </div>
            {!isCollapsed && (
              <div className="mt-2 text-center">
                <span className="text-xs text-gray-400">Settings</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
