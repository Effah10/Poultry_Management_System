import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { DeathRecord, CreateDeathRecordData } from '../../../../types/livestock-assignment';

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

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const deathRecords = readDeathRecordsData();
    const record = deathRecords.find(r => r.id === id);

    if (!record) {
      return NextResponse.json({ message: 'Death record not found' }, { status: 404 });
    }

    return NextResponse.json(record);
  } catch (error) {
    console.error('Error fetching death record:', error);
    return NextResponse.json({ message: 'Failed to fetch death record' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const updatedRecordData: CreateDeathRecordData = await request.json();
    let deathRecords = readDeathRecordsData();

    const recordIndex = deathRecords.findIndex(r => r.id === id);

    if (recordIndex === -1) {
      return NextResponse.json({ message: 'Death record not found' }, { status: 404 });
    }

    const updatedRecord: DeathRecord = {
      ...deathRecords[recordIndex],
      ...updatedRecordData,
      updatedAt: new Date().toISOString(),
    };

    deathRecords[recordIndex] = updatedRecord;
    writeDeathRecordsData(deathRecords);

    return NextResponse.json(updatedRecord);
  } catch (error) {
    console.error('Error updating death record:', error);
    return NextResponse.json({ message: 'Failed to update death record' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    let deathRecords = readDeathRecordsData();

    const initialLength = deathRecords.length;
    deathRecords = deathRecords.filter(r => r.id !== id);

    if (deathRecords.length === initialLength) {
      return NextResponse.json({ message: 'Death record not found' }, { status: 404 });
    }

    writeDeathRecordsData(deathRecords);

    return NextResponse.json({ message: 'Death record deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting death record:', error);
    return NextResponse.json({ message: 'Failed to delete death record' }, { status: 500 });
  }
}
