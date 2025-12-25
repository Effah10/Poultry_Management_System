export interface EggProduction {
  id: string;
  date: string; // YYYY-MM-DD
  shedId: string;
  shedName: string;
  eggsCollected: number;
  crackedRejected: number;
  collectedBy: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateEggProductionData {
  date: string;
  shedId: string;
  eggsCollected: number;
  crackedRejected: number;
  collectedBy: string;
  notes?: string;
}

export interface UpdateEggProductionData {
  date?: string;
  shedId?: string;
  eggsCollected?: number;
  crackedRejected?: number;
  collectedBy?: string;
  notes?: string;
}

export interface EggProductionFilters {
  q?: string;
  shedId?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'date' | 'shedName' | 'eggsCollected' | 'collectedBy' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface EggProductionListResponse {
  data: EggProduction[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface EggProductionSummary {
  totalEggsToday: number;
  weeklyProduction: number;
  averageEggsPerHen: number;
  crackedRejectedCount: number;
}

export interface ProductionInsight {
  date: string;
  eggsCollected: number;
  crackedRejected: number;
  netProduction: number;
}
