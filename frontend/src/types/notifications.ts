export type NotificationType = 
  | 'mortality' 
  | 'sales' 
  | 'expenses' 
  | 'stock' 
  | 'transfers' 
  | 'vaccines'
  | 'general';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: Date;
  read: boolean;
  data?: Record<string, any>; // Additional data for specific notification types
}

export interface NotificationFilters {
  type?: NotificationType;
  read?: boolean;
}

export interface NotificationStats {
  total: number;
  unread: number;
  byType: Record<NotificationType, number>;
}
