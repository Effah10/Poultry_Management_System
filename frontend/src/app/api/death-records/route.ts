import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { DeathRecord, CreateDeathRecordData } from '../../../types/livestock-assignment';

const DATA_FILE = path.join(process.cwd(), 'data', 'death-records.json');

function readDeathRecordsData(): DeathRecord[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

function writeDeathRecordsData(deathRecords: DeathRecord[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(deathRecords, null, 2), 'utf-8');
}

// Seed data if file is empty
if (!fs.existsSync(DATA_FILE) || readDeathRecordsData().length === 0) {
  const seedDeathRecords: DeathRecord[] = [
    {
      id: 'death-1',
      animalId: 'CHK-001',
      batchId: 'BATCH-001',
      shedId: 'shed-1',
      shedName: 'Broiler House 1',
      deathDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
      cause: 'Disease',
      notes: 'Respiratory infection',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'death-2',
      animalId: 'CHK-003',
      batchId: 'BATCH-001',
      shedId: 'shed-1',
      shedName: 'Broiler House 1',
      deathDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
      cause: 'Accident',
      notes: 'Equipment injury',
      createdAt: new Date().toISOString(),
    },
  ];
  writeDeathRecordsData(seedDeathRecords);
}

export async function GET() {
  try {
    const deathRecords = readDeathRecordsData();
    return NextResponse.json(deathRecords);
  } catch (error) {
    console.error('Error fetching death records:', error);
    return NextResponse.json({ message: 'Failed to fetch death records' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const newDeathRecordData: CreateDeathRecordData = await request.json();
    const deathRecords = readDeathRecordsData();

    const newDeathRecord: DeathRecord = {
      id: `death-${Date.now()}`,
      ...newDeathRecordData,
      createdAt: new Date().toISOString(),
    };

    deathRecords.push(newDeathRecord);
    writeDeathRecordsData(deathRecords);

    return NextResponse.json(newDeathRecord, { status: 201 });
  } catch (error) {
    console.error('Error creating death record:', error);
    return NextResponse.json({ message: 'Failed to create death record' }, { status: 500 });
  }
}
