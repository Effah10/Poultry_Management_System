import { Food } from '../../types/food';
import { Vaccine } from '../../types/vaccine';
import { FeedUsage } from '../../types/food';
import { Shed } from '../../types/shed';
import { LivestockAssignment } from '../../types/livestock-assignment';

const getAbsoluteUrl = (path: string) => {
  if (typeof window !== 'undefined') {
    return path; // Client-side: use relative URL
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}${path}`; // Server-side: use absolute URL
};

export interface StockItem {
  id: string;
  name: string;
  type: 'Feed' | 'Vaccine';
  currentQuantity: number;
  unit: string;
  avgDailyUsage: number;
  projectedDaysToStockout: number | null;
  lowStockFlag: boolean;
  assignedSheds: string[];
  expiryDate?: string;
  supplier?: string;
}

export interface StockSummary {
  totalFoodStock: number;
  totalVaccineUnits: number;
  lowStockCount: number;
  projectedDaysToStockout: number;
}

export interface StockProjection {
  date: string;
  quantity: number;
}

export async function fetchInventory(): Promise<{ food: Food[]; vaccines: Vaccine[] }> {
  try {
    const [foodResponse, vaccinesResponse] = await Promise.all([
      fetch(getAbsoluteUrl('/api/food?pageSize=100')),
      fetch(getAbsoluteUrl('/api/vaccines?pageSize=100'))
    ]);

    const foodData = foodResponse.ok ? await foodResponse.json() : { data: [] };
    const vaccinesData = vaccinesResponse.ok ? await vaccinesResponse.json() : { data: [] };

    return {
      food: foodData.data || [],
      vaccines: vaccinesData.data || []
    };
  } catch (error) {
    console.error('Error fetching inventory:', error);
    return { food: [], vaccines: [] };
  }
}

export async function fetchUsageLogs(): Promise<FeedUsage[]> {
  try {
    const response = await fetch(getAbsoluteUrl('/api/feed-usage?pageSize=100'));
    if (!response.ok) {
      return [];
    }
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching usage logs:', error);
    return [];
  }
}

export async function fetchShedAssignments(): Promise<{ sheds: Shed[]; assignments: LivestockAssignment[] }> {
  try {
    const [shedsResponse, assignmentsResponse] = await Promise.all([
      fetch(getAbsoluteUrl('/api/sheds?pageSize=100')),
      fetch(getAbsoluteUrl('/api/livestock-assignments?pageSize=100'))
    ]);

    const shedsData = shedsResponse.ok ? await shedsResponse.json() : { data: [] };
    const assignmentsData = assignmentsResponse.ok ? await assignmentsResponse.json() : { data: [] };

    return {
      sheds: shedsData.data || [],
      assignments: assignmentsData.data || []
    };
  } catch (error) {
    console.error('Error fetching shed assignments:', error);
    return { sheds: [], assignments: [] };
  }
}

export function computeStockMetrics(
  food: Food[],
  vaccines: Vaccine[],
  usageLogs: FeedUsage[],
  sheds: Shed[],
  assignments: LivestockAssignment[],
  multiplier: number = 1,
  lowStockThreshold: number = 7
): { stockItems: StockItem[]; summary: StockSummary } {
  // Calculate average daily usage for each food item
  const foodUsageMap = new Map<string, number>();
  const foodUsageCount = new Map<string, number>();
  
  usageLogs.forEach(usage => {
    const key = usage.feedType;
    const existingUsage = foodUsageMap.get(key) || 0;
    const existingCount = foodUsageCount.get(key) || 0;
    
    // Calculate days between usage and now
    const usageDate = new Date(usage.date);
    const now = new Date();
    const daysDiff = Math.max(1, Math.ceil((now.getTime() - usageDate.getTime()) / (1000 * 60 * 60 * 24)));
    
    foodUsageMap.set(key, existingUsage + usage.quantityUsed);
    foodUsageCount.set(key, existingCount + daysDiff);
  });

  // Create stock items from food
  const foodStockItems: StockItem[] = food.map(item => {
    const totalUsage = foodUsageMap.get(item.name) || 0;
    const totalDays = foodUsageCount.get(item.name) || 30; // Default to 30 days if no usage
    const avgDailyUsage = totalUsage / totalDays;
    const projectedDays = avgDailyUsage > 0 ? Math.floor(item.quantity / (avgDailyUsage * multiplier)) : null;
    
    return {
      id: item.id,
      name: item.name,
      type: 'Feed' as const,
      currentQuantity: item.quantity,
      unit: item.unit || 'kg',
      avgDailyUsage,
      projectedDaysToStockout: projectedDays,
      lowStockFlag: projectedDays !== null && projectedDays < lowStockThreshold,
      assignedSheds: [], // Will be populated based on shed assignments
      expiryDate: item.expiryDate,
      supplier: item.supplier
    };
  });

  // Create stock items from vaccines
  const vaccineStockItems: StockItem[] = vaccines.map(item => {
    // Vaccines typically have lower usage rates
    const avgDailyUsage = 0.1; // Default low usage for vaccines
    const projectedDays = Math.floor(item.quantity / (avgDailyUsage * multiplier));
    
    return {
      id: item.id,
      name: item.name,
      type: 'Vaccine' as const,
      currentQuantity: item.quantity,
      unit: 'units',
      avgDailyUsage,
      projectedDaysToStockout: projectedDays,
      lowStockFlag: projectedDays < lowStockThreshold,
      assignedSheds: [], // Will be populated based on shed assignments
      expiryDate: item.expiryDate,
      supplier: item.supplier
    };
  });

  const stockItems = [...foodStockItems, ...vaccineStockItems];

  // Calculate summary metrics
  const totalFoodStock = food.reduce((sum, item) => sum + item.quantity, 0);
  const totalVaccineUnits = vaccines.reduce((sum, item) => sum + item.quantity, 0);
  const lowStockCount = stockItems.filter(item => item.lowStockFlag).length;
  
  // Calculate average projected days to stockout for items with projections
  const itemsWithProjections = stockItems.filter(item => item.projectedDaysToStockout !== null);
  const avgProjectedDays = itemsWithProjections.length > 0 
    ? itemsWithProjections.reduce((sum, item) => sum + (item.projectedDaysToStockout || 0), 0) / itemsWithProjections.length
    : 0;

  const summary: StockSummary = {
    totalFoodStock,
    totalVaccineUnits,
    lowStockCount,
    projectedDaysToStockout: Math.round(avgProjectedDays)
  };

  return { stockItems, summary };
}

export function generateStockProjection(
  stockItem: StockItem,
  days: number = 30
): StockProjection[] {
  const projections: StockProjection[] = [];
  const startDate = new Date();
  
  for (let i = 0; i <= days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    
    const projectedQuantity = Math.max(0, stockItem.currentQuantity - (stockItem.avgDailyUsage * i));
    
    projections.push({
      date: date.toISOString().split('T')[0],
      quantity: projectedQuantity
    });
  }
  
  return projections;
}
