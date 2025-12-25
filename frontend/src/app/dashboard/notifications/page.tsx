import DashboardLayout from '@/components/DashboardLayout';
import NotificationsContent from './NotificationsContent';

// Mock notifications data
const mockNotifications = [
  {
    id: '1',
    type: 'mortality' as const,
    title: 'Mortality Alert',
    description: '3 birds died in Shed A today',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    read: false,
    data: { shedName: 'Shed A', count: 3 }
  },
  {
    id: '2',
    type: 'sales' as const,
    title: 'New Sales Record',
    description: 'Egg sales recorded: 20 trays sold for GHS 400',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    read: false,
    data: { product: 'Eggs', quantity: 20, amount: 400 }
  },
  {
    id: '3',
    type: 'expenses' as const,
    title: 'Expense Logged',
    description: 'Feed purchase recorded: GHS 500',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    read: true,
    data: { category: 'Feed', amount: 500 }
  },
  {
    id: '4',
    type: 'stock' as const,
    title: 'Low Stock Alert',
    description: 'Feed stock running low in inventory',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    read: false,
    data: { item: 'Feed', currentStock: 5, threshold: 10 }
  },
  {
    id: '5',
    type: 'transfers' as const,
    title: 'Livestock Transfer',
    description: '10 birds transferred from Shed A → Shed B',
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
    read: true,
    data: { fromShed: 'Shed A', toShed: 'Shed B', count: 10 }
  },
  {
    id: '6',
    type: 'vaccines' as const,
    title: 'Vaccination Scheduled',
    description: 'Vaccination due for 50 birds in Shed C',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    read: false,
    data: { shedName: 'Shed C', count: 50, vaccineType: 'Newcastle' }
  },
  {
    id: '7',
    type: 'sales' as const,
    title: 'Sales Milestone',
    description: 'Monthly sales target reached: GHS 5,000',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    read: true,
    data: { target: 5000, achieved: 5200 }
  },
  {
    id: '8',
    type: 'mortality' as const,
    title: 'Mortality Rate Alert',
    description: 'High mortality rate detected in Shed B (5% this week)',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    read: true,
    data: { shedName: 'Shed B', rate: 5, period: 'week' }
  }
];

export default function NotificationsPage() {
  return (
    <DashboardLayout>
      <NotificationsContent initialNotifications={mockNotifications} />
    </DashboardLayout>
  );
}
