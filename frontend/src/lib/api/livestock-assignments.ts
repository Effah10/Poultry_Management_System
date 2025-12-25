import { 
  LivestockAssignment, 
  CreateLivestockAssignmentData,
  DeathRecord,
  CreateDeathRecordData,
  TransferRecord,
  CreateTransferRecordData
} from '../../types/livestock-assignment';

const getAbsoluteUrl = (path: string) => {
  if (typeof window !== 'undefined') {
    return path; // Client-side: use relative URL
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}${path}`; // Server-side: use absolute URL
};

// Livestock Assignments
export async function listLivestockAssignments(): Promise<LivestockAssignment[]> {
  const url = getAbsoluteUrl('/api/livestock-assignments');
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch livestock assignments');
  }
  return response.json();
}

export async function createLivestockAssignment(data: CreateLivestockAssignmentData): Promise<LivestockAssignment> {
  const url = getAbsoluteUrl('/api/livestock-assignments');
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create livestock assignment');
  }
  return response.json();
}

// Death Records
export async function listDeathRecords(): Promise<DeathRecord[]> {
  const url = getAbsoluteUrl('/api/death-records');
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch death records');
  }
  return response.json();
}

export async function createDeathRecord(data: CreateDeathRecordData): Promise<DeathRecord> {
  const url = getAbsoluteUrl('/api/death-records');
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create death record');
  }
  return response.json();
}

// Transfer Records
export async function listTransferRecords(): Promise<TransferRecord[]> {
  const url = getAbsoluteUrl('/api/transfer-records');
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch transfer records');
  }
  return response.json();
}

export async function createTransferRecord(data: CreateTransferRecordData): Promise<TransferRecord> {
  const url = getAbsoluteUrl('/api/transfer-records');
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create transfer record');
  }
  return response.json();
}

// Delete functions
export async function deleteDeathRecord(id: string): Promise<void> {
  const url = getAbsoluteUrl(`/api/death-records/${id}`);
  const response = await fetch(url, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete death record');
  }
}

export async function deleteTransferRecord(id: string): Promise<void> {
  const url = getAbsoluteUrl(`/api/transfer-records/${id}`);
  const response = await fetch(url, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete transfer record');
  }
}

export async function updateDeathRecord(id: string, data: CreateDeathRecordData): Promise<DeathRecord> {
  const url = getAbsoluteUrl(`/api/death-records/${id}`);
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update death record');
  }
  return response.json();
}

export async function updateTransferRecord(id: string, data: CreateTransferRecordData): Promise<TransferRecord> {
  const url = getAbsoluteUrl(`/api/transfer-records/${id}`);
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update transfer record');
  }
  return response.json();
}
