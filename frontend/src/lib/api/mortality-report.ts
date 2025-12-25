import { DeathRecord } from '@/types/livestock-assignment';
import { Shed } from '@/types/shed';
import { LivestockAssignment } from '@/types/livestock-assignment';

export interface MortalityReportData {
  totalDeaths: number;
  totalAliveLivestock: number;
  totalAssignedLivestock: number;
  mortalityRate: number;
  shedWithHighestDeaths: string;
  mostCommonCause: string;
  dailyTrends: Array<{
    date: string;
    deaths: number;
  }>;
  shedComparison: Array<{
    shedName: string;
    deaths: number;
    aliveLivestock: number;
    mortalityRate: number;
  }>;
  causesBreakdown: Array<{
    cause: string;
    count: number;
    percentage: number;
  }>;
  mortalityRecords: DeathRecord[];
  hotspotAlert?: {
    shedName: string;
    deaths: number;
    message: string;
  };
}

export interface MortalityReportFilters {
  dateRange: {
    from: string;
    to: string;
  };
  shedId?: string;
  cause?: string;
}

export async function fetchMortalityData(): Promise<DeathRecord[]> {
  try {
    const response = await fetch('/api/death-records');
    if (!response.ok) {
      throw new Error('Failed to fetch mortality data');
    }
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching mortality data:', error);
    // Return sample data if API fails
    return getSampleMortalityData();
  }
}

export async function fetchShedsData(): Promise<Shed[]> {
  try {
    const response = await fetch('/api/sheds?pageSize=100');
    if (!response.ok) {
      throw new Error('Failed to fetch sheds data');
    }
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching sheds data:', error);
    return getSampleShedsData();
  }
}

export async function fetchLivestockAssignments(): Promise<LivestockAssignment[]> {
  try {
    const response = await fetch('/api/livestock-assignments');
    if (!response.ok) {
      throw new Error('Failed to fetch livestock assignments');
    }
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching livestock assignments:', error);
    return getSampleLivestockAssignments();
  }
}

export function computeMortalityMetrics(
  mortalityData: DeathRecord[],
  sheds: Shed[],
  assignments: LivestockAssignment[],
  filters: MortalityReportFilters
): MortalityReportData {
  // Filter mortality data by date range
  const filteredMortality = mortalityData.filter(record => {
    const recordDate = new Date(record.deathDate);
    const fromDate = new Date(filters.dateRange.from);
    const toDate = new Date(filters.dateRange.to);
    return recordDate >= fromDate && recordDate <= toDate;
  });

  // Filter by shed if specified
  const shedFilteredMortality = filters.shedId 
    ? filteredMortality.filter(record => record.shedId === filters.shedId)
    : filteredMortality;

  // Filter by cause if specified
  const finalMortality = filters.cause
    ? shedFilteredMortality.filter(record => record.cause === filters.cause)
    : shedFilteredMortality;

  const totalDeaths = finalMortality.length;

  // Calculate current alive livestock (total assignments minus deaths)
  const totalAssignedLivestock = assignments.reduce((sum, assignment) => sum + assignment.count, 0);
  const totalDeathsInPeriod = mortalityData.filter(record => {
    const recordDate = new Date(record.deathDate);
    const fromDate = new Date(filters.dateRange.from);
    const toDate = new Date(filters.dateRange.to);
    return recordDate >= fromDate && recordDate <= toDate;
  }).length;
  
  const currentAliveLivestock = Math.max(0, totalAssignedLivestock - totalDeathsInPeriod);
  const mortalityRate = totalAssignedLivestock > 0 ? (totalDeaths / totalAssignedLivestock) * 100 : 0;

  // Find shed with highest deaths
  const shedDeathCounts = sheds.map(shed => {
    const deaths = finalMortality.filter(record => record.shedId === shed.id).length;
    return { shedName: shed.name, deaths };
  });
  const highestDeathsShed = shedDeathCounts.reduce((max, current) => 
    current.deaths > max.deaths ? current : max, 
    { shedName: 'No Data', deaths: 0 }
  );

  // Find most common cause
  const causeCounts = finalMortality.reduce((acc, record) => {
    acc[record.cause] = (acc[record.cause] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const mostCommonCause = Object.entries(causeCounts).reduce((max, [cause, count]) => 
    count > max.count ? { cause, count } : max,
    { cause: 'No Data', count: 0 }
  ).cause;

  // Calculate daily trends
  const dailyTrends = calculateDailyTrends(finalMortality, filters.dateRange);

  // Calculate shed comparison
  const shedComparison = sheds.map(shed => {
    const deaths = finalMortality.filter(record => record.shedId === shed.id).length;
    const shedAssignedLivestock = assignments
      .filter(assignment => assignment.shedId === shed.id)
      .reduce((sum, assignment) => sum + assignment.count, 0);
    const shedAliveLivestock = Math.max(0, shedAssignedLivestock - deaths);
    const shedMortalityRate = shedAssignedLivestock > 0 ? (deaths / shedAssignedLivestock) * 100 : 0;
    
    return {
      shedName: shed.name,
      deaths,
      aliveLivestock: shedAliveLivestock,
      mortalityRate: shedMortalityRate
    };
  });

  // Calculate causes breakdown
  const causesBreakdown = Object.entries(causeCounts).map(([cause, count]) => ({
    cause,
    count,
    percentage: totalDeaths > 0 ? (count / totalDeaths) * 100 : 0
  }));

  // Check for hotspot alert
  const hotspotAlert = checkHotspotAlert(shedComparison, finalMortality);

  return {
    totalDeaths,
    totalAliveLivestock: currentAliveLivestock,
    totalAssignedLivestock: totalAssignedLivestock,
    mortalityRate,
    shedWithHighestDeaths: highestDeathsShed.shedName,
    mostCommonCause,
    dailyTrends,
    shedComparison,
    causesBreakdown,
    mortalityRecords: finalMortality,
    hotspotAlert
  };
}

function calculateDailyTrends(mortalityData: DeathRecord[], dateRange: { from: string; to: string }) {
  const trends: Array<{ date: string; deaths: number }> = [];
  const fromDate = new Date(dateRange.from);
  const toDate = new Date(dateRange.to);
  
  for (let date = new Date(fromDate); date <= toDate; date.setDate(date.getDate() + 1)) {
    const dateStr = date.toISOString().split('T')[0];
    const deaths = mortalityData.filter(record => 
      record.deathDate === dateStr
    ).length;
    
    trends.push({ date: dateStr, deaths });
  }
  
  return trends;
}

function checkHotspotAlert(shedComparison: Array<{ shedName: string; deaths: number; mortalityRate: number }>, mortalityData: DeathRecord[]) {
  // Find shed with highest deaths in the last 30 days
  const highestDeathsShed = shedComparison.reduce((max, current) => 
    current.deaths > max.deaths ? current : max,
    { shedName: '', deaths: 0, mortalityRate: 0 }
  );

  // Alert if deaths > 5 or mortality rate > 10%
  if (highestDeathsShed.deaths > 5 || highestDeathsShed.mortalityRate > 10) {
    return {
      shedName: highestDeathsShed.shedName,
      deaths: highestDeathsShed.deaths,
      message: `⚠️ ${highestDeathsShed.shedName} has ${highestDeathsShed.deaths} deaths (${highestDeathsShed.mortalityRate.toFixed(1)}% mortality rate).`
    };
  }

  return undefined;
}

// Sample data functions
function getSampleMortalityData(): DeathRecord[] {
  return [
    {
      id: '1',
      animalId: 'CH001',
      shedId: 'shed-1',
      shedName: 'Shed A',
      deathDate: '2025-09-25',
      cause: 'Disease',
      notes: 'Respiratory infection',
      createdAt: '2025-09-25T10:00:00Z',
      updatedAt: '2025-09-25T10:00:00Z'
    },
    {
      id: '2',
      animalId: 'CH002',
      shedId: 'shed-1',
      shedName: 'Shed A',
      deathDate: '2025-09-24',
      cause: 'Injury',
      notes: 'Broken leg',
      createdAt: '2025-09-24T14:30:00Z',
      updatedAt: '2025-09-24T14:30:00Z'
    },
    {
      id: '3',
      animalId: 'CH003',
      shedId: 'shed-2',
      shedName: 'Shed B',
      deathDate: '2025-09-23',
      cause: 'Disease',
      notes: 'Viral infection',
      createdAt: '2025-09-23T09:15:00Z',
      updatedAt: '2025-09-23T09:15:00Z'
    },
    {
      id: '4',
      animalId: 'CH004',
      shedId: 'shed-2',
      shedName: 'Shed B',
      deathDate: '2025-09-22',
      cause: 'Predators',
      notes: 'Attacked by wild animals',
      createdAt: '2025-09-22T16:45:00Z',
      updatedAt: '2025-09-22T16:45:00Z'
    },
    {
      id: '5',
      animalId: 'CH005',
      shedId: 'shed-1',
      shedName: 'Shed A',
      deathDate: '2025-09-21',
      cause: 'Disease',
      notes: 'Bacterial infection',
      createdAt: '2025-09-21T11:20:00Z',
      updatedAt: '2025-09-21T11:20:00Z'
    }
  ];
}

function getSampleShedsData(): Shed[] {
  return [
    {
      id: 'shed-1',
      name: 'Shed A',
      capacity: 100,
      location: 'North Field',
      condition: 'Good',
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z'
    },
    {
      id: 'shed-2',
      name: 'Shed B',
      capacity: 80,
      location: 'South Field',
      condition: 'Good',
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z'
    }
  ];
}

function getSampleLivestockAssignments(): LivestockAssignment[] {
  return [
    {
      id: '1',
      shedId: 'shed-1',
      shedName: 'Shed A',
      tag: 'CH001',
      breed: 'Broiler',
      ageWeeks: 6,
      count: 50,
      healthStatus: 'Healthy',
      arrivalDate: '2025-09-01',
      notes: 'Healthy batch',
      createdAt: '2025-09-01T00:00:00Z',
      updatedAt: '2025-09-01T00:00:00Z'
    },
    {
      id: '2',
      shedId: 'shed-2',
      shedName: 'Shed B',
      tag: 'CH002',
      breed: 'Layer',
      ageWeeks: 8,
      count: 40,
      healthStatus: 'Healthy',
      arrivalDate: '2025-09-01',
      notes: 'Laying hens',
      createdAt: '2025-09-01T00:00:00Z',
      updatedAt: '2025-09-01T00:00:00Z'
    }
  ];
}
