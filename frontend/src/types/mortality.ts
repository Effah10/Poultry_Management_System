export interface MortalityRecord {
  id: string;
  animalId: string;
  shedId: string;
  shedName: string;
  dateOfDeath: string; // YYYY-MM-DD
  causeOfDeath: 'Disease' | 'Accident' | 'Natural' | 'Predator' | 'Heat Stress' | 'Cold Stress' | 'Other';
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateMortalityData {
  animalId: string;
  shedId: string;
  dateOfDeath: string;
  causeOfDeath: 'Disease' | 'Accident' | 'Natural' | 'Predator' | 'Heat Stress' | 'Cold Stress' | 'Other';
  notes?: string;
}

export interface UpdateMortalityData {
  animalId?: string;
  shedId?: string;
  dateOfDeath?: string;
  causeOfDeath?: 'Disease' | 'Accident' | 'Natural' | 'Predator' | 'Heat Stress' | 'Cold Stress' | 'Other';
  notes?: string;
}

export interface MortalityFilters {
  q?: string;
  shedId?: string;
  causeOfDeath?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'dateOfDeath' | 'shedName' | 'animalId' | 'causeOfDeath' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface MortalityListResponse {
  data: MortalityRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface MortalitySummary {
  totalDeaths: number;
  deathsByShed: Record<string, number>;
  deathsByCause: Record<string, number>;
  recentDeaths: number; // Last 7 days
}

export interface MortalityInsight {
  category: string;
  count: number;
  percentage: number;
  color: string;
}
