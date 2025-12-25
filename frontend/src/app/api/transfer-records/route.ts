import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { TransferRecord, CreateTransferRecordData } from '../../../types/livestock-assignment';

const DATA_FILE = path.join(process.cwd(), 'data', 'transfer-records.json');

function readTransferRecordsData(): TransferRecord[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

function writeTransferRecordsData(transferRecords: TransferRecord[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(transferRecords, null, 2), 'utf-8');
}

// Seed data if file is empty
if (!fs.existsSync(DATA_FILE) || readTransferRecordsData().length === 0) {
  const seedTransferRecords: TransferRecord[] = [
    {
      id: 'transfer-1',
      animalId: 'CHK-002',
      batchId: 'BATCH-002',
      fromShedId: 'shed-1',
      fromShedName: 'Broiler House 1',
      toShedId: 'shed-2',
      toShedName: 'Layer House 1',
      transferDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
      reason: 'Growth stage',
      notes: 'Moved to layer house for egg production',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'transfer-2',
      animalId: 'CHK-004',
      batchId: 'BATCH-001',
      fromShedId: 'shed-1',
      fromShedName: 'Broiler House 1',
      toShedId: 'shed-3',
      toShedName: 'Chick Brooding Unit',
      transferDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
      reason: 'Health treatment',
      notes: 'Moved for specialized care',
      createdAt: new Date().toISOString(),
    },
  ];
  writeTransferRecordsData(seedTransferRecords);
}

export async function GET() {
  try {
    const transferRecords = readTransferRecordsData();
    return NextResponse.json(transferRecords);
  } catch (error) {
    console.error('Error fetching transfer records:', error);
    return NextResponse.json({ message: 'Failed to fetch transfer records' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const newTransferRecordData: CreateTransferRecordData = await request.json();
    const transferRecords = readTransferRecordsData();

    const newTransferRecord: TransferRecord = {
      id: `transfer-${Date.now()}`,
      ...newTransferRecordData,
      createdAt: new Date().toISOString(),
    };

    transferRecords.push(newTransferRecord);
    writeTransferRecordsData(transferRecords);

    return NextResponse.json(newTransferRecord, { status: 201 });
  } catch (error) {
    console.error('Error creating transfer record:', error);
    return NextResponse.json({ message: 'Failed to create transfer record' }, { status: 500 });
  }
}
