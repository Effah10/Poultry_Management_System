export interface LivestockAssignment {
  id: string;
  purchaseId: string;
  shedId: string;
  shedName: string;
  animalId: string;
  batchId?: string;
  assignedDate: string;
  notes?: string;
  createdAt: string;
}

export interface DeathRecord {
  id: string;
  animalId: string;
  batchId?: string;
  shedId: string;
  shedName: string;
  deathDate: string;
  cause: string;
  notes?: string;
  createdAt: string;
}

export interface TransferRecord {
  id: string;
  animalId: string;
  batchId?: string;
  fromShedId: string;
  fromShedName: string;
  toShedId: string;
  toShedName: string;
  transferDate: string;
  reason: string;
  notes?: string;
  createdAt: string;
}

export interface CreateLivestockAssignmentData {
  purchaseId: string;
  shedId: string;
  animalId: string;
  batchId?: string;
  assignedDate: string;
  notes?: string;
}

export interface CreateDeathRecordData {
  animalId: string;
  batchId?: string;
  shedId: string;
  deathDate: string;
  cause: string;
  notes?: string;
}

export interface CreateTransferRecordData {
  animalId: string;
  batchId?: string;
  fromShedId: string;
  toShedId: string;
  transferDate: string;
  reason: string;
  notes?: string;
}
