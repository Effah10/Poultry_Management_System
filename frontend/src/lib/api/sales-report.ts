import { Sale } from '../../types/sales';

const getAbsoluteUrl = (path: string) => {
  if (typeof window !== 'undefined') {
    return path; // Client-side: use relative URL
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}${path}`; // Server-side: use absolute URL
};

export interface SalesSummary {
  totalSales: number;
  totalRevenue: number;
  avgSalePerDay: number;
  topSellingProduct: string;
  bestDay: {
    date: string;
    revenue: number;
  };
}

export interface SalesTrend {
  date: string;
  revenue: number;
  sales: number;
}

export interface ProductBreakdown {
  product: string;
  revenue: number;
  quantity: number;
  percentage: number;
}

export interface SalesReportData {
  sales: Sale[];
  summary: SalesSummary;
  trends: SalesTrend[];
  productBreakdown: ProductBreakdown[];
}

export async function fetchSalesData(): Promise<Sale[]> {
  try {
    const response = await fetch(getAbsoluteUrl('/api/sales?pageSize=100'));
    if (!response.ok) {
      return [];
    }
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching sales data:', error);
    return [];
  }
}

export function computeSalesMetrics(sales: Sale[], dateRange: { from: string; to: string }): SalesReportData {
  // Filter sales by date range
  const filteredSales = sales.filter(sale => {
    const saleDate = new Date(sale.date);
    const fromDate = new Date(dateRange.from);
    const toDate = new Date(dateRange.to);
    return saleDate >= fromDate && saleDate <= toDate;
  });

  // Calculate summary metrics
  const totalSales = filteredSales.length;
  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.amount, 0);
  
  // Calculate number of days in range
  const fromDate = new Date(dateRange.from);
  const toDate = new Date(dateRange.to);
  const daysDiff = Math.max(1, Math.ceil((toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24)));
  const avgSalePerDay = totalRevenue / daysDiff;

  // Find top selling product by revenue
  const productRevenue = filteredSales.reduce((acc, sale) => {
    acc[sale.productType] = (acc[sale.productType] || 0) + sale.amount;
    return acc;
  }, {} as Record<string, number>);

  const topSellingProduct = Object.entries(productRevenue)
    .sort(([,a], [,b]) => b - a)[0]?.[0] || 'No sales';

  // Find best day
  const dailyRevenue = filteredSales.reduce((acc, sale) => {
    acc[sale.date] = (acc[sale.date] || 0) + sale.amount;
    return acc;
  }, {} as Record<string, number>);

  const bestDayEntry = Object.entries(dailyRevenue)
    .sort(([,a], [,b]) => b - a)[0];

  const bestDay = bestDayEntry ? {
    date: bestDayEntry[0],
    revenue: bestDayEntry[1]
  } : {
    date: 'No sales',
    revenue: 0
  };

  const summary: SalesSummary = {
    totalSales,
    totalRevenue,
    avgSalePerDay,
    topSellingProduct,
    bestDay
  };

  // Calculate trends (daily)
  const trends: SalesTrend[] = [];
  const currentDate = new Date(fromDate);
  
  while (currentDate <= toDate) {
    const dateStr = currentDate.toISOString().split('T')[0];
    const daySales = filteredSales.filter(sale => sale.date === dateStr);
    const dayRevenue = daySales.reduce((sum, sale) => sum + sale.amount, 0);
    
    trends.push({
      date: dateStr,
      revenue: dayRevenue,
      sales: daySales.length
    });
    
    currentDate.setDate(currentDate.getDate() + 1);
  }

  // Calculate product breakdown
  const productStats = filteredSales.reduce((acc, sale) => {
    if (!acc[sale.productType]) {
      acc[sale.productType] = { revenue: 0, quantity: 0 };
    }
    acc[sale.productType].revenue += sale.amount;
    acc[sale.productType].quantity += sale.quantity;
    return acc;
  }, {} as Record<string, { revenue: number; quantity: number }>);

  const productBreakdown: ProductBreakdown[] = Object.entries(productStats)
    .map(([product, stats]) => ({
      product,
      revenue: stats.revenue,
      quantity: stats.quantity,
      percentage: totalRevenue > 0 ? (stats.revenue / totalRevenue) * 100 : 0
    }))
    .sort((a, b) => b.revenue - a.revenue);

  return {
    sales: filteredSales,
    summary,
    trends,
    productBreakdown
  };
}

export function getDateRangeOptions() {
  const today = new Date();
  const last7Days = new Date(today);
  last7Days.setDate(today.getDate() - 7);
  
  const last30Days = new Date(today);
  last30Days.setDate(today.getDate() - 30);
  
  const last90Days = new Date(today);
  last90Days.setDate(today.getDate() - 90);

  return {
    '7days': {
      label: 'Last 7 Days',
      from: last7Days.toISOString().split('T')[0],
      to: today.toISOString().split('T')[0]
    },
    '30days': {
      label: 'Last 30 Days',
      from: last30Days.toISOString().split('T')[0],
      to: today.toISOString().split('T')[0]
    },
    '90days': {
      label: 'Last 90 Days',
      from: last90Days.toISOString().split('T')[0],
      to: today.toISOString().split('T')[0]
    }
  };
}
