export interface Shed {
  id: string;
  name: string;
  capacity: number;
  location: string;
  description?: string;
  assignedLivestockCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateShedData {
  name: string;
  capacity: number;
  location: string;
  description?: string;
}

export interface ShedFilters {
  q?: string;
  location?: string;
  sortBy?: 'name' | 'capacity' | 'location' | 'assignedLivestockCount' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface ShedListResponse {
  data: Shed[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface DeathRecord {
  id: string;
  livestockId: string;
  livestockTag: string;
  shedId: string;
  shedName: string;
  deathDate: string;
  cause: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateDeathRecordData {
  livestockId: string;
  shedId: string;
  deathDate: string;
  cause: string;
  notes?: string;
}

export interface DeathFilters {
  q?: string;
  shedId?: string;
  cause?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'livestockTag' | 'shedName' | 'deathDate' | 'cause' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface DeathListResponse {
  data: DeathRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface TransferRecord {
  id: string;
  livestockId: string;
  livestockTag: string;
  fromShedId: string;
  fromShedName: string;
  toShedId: string;
  toShedName: string;
  transferDate: string;
  reason: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateTransferRecordData {
  livestockId: string;
  fromShedId: string;
  toShedId: string;
  transferDate: string;
  reason: string;
  notes?: string;
}

export interface TransferFilters {
  q?: string;
  fromShedId?: string;
  toShedId?: string;
  reason?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'livestockTag' | 'fromShedName' | 'toShedName' | 'transferDate' | 'reason' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface TransferListResponse {
  data: TransferRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PurchaseAssignment {
  id: string;
  purchaseId: string;
  purchaseItemName: string;
  shedId: string;
  shedName: string;
  assignedQuantity: number;
  assignedDate: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreatePurchaseAssignmentData {
  purchaseId: string;
  shedId: string;
  assignedQuantity: number;
  assignedDate: string;
  notes?: string;
}

export interface PurchaseAssignmentFilters {
  q?: string;
  shedId?: string;
  purchaseId?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'purchaseItemName' | 'shedName' | 'assignedQuantity' | 'assignedDate' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface PurchaseAssignmentListResponse {
  data: PurchaseAssignment[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}