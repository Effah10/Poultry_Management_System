import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { TransferRecord, CreateTransferRecordData } from '../../../../types/livestock-assignment';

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

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const transferRecords = readTransferRecordsData();
    const record = transferRecords.find(r => r.id === id);

    if (!record) {
      return NextResponse.json({ message: 'Transfer record not found' }, { status: 404 });
    }

    return NextResponse.json(record);
  } catch (error) {
    console.error('Error fetching transfer record:', error);
    return NextResponse.json({ message: 'Failed to fetch transfer record' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const updatedRecordData: CreateTransferRecordData = await request.json();
    let transferRecords = readTransferRecordsData();

    const recordIndex = transferRecords.findIndex(r => r.id === id);

    if (recordIndex === -1) {
      return NextResponse.json({ message: 'Transfer record not found' }, { status: 404 });
    }

    const updatedRecord: TransferRecord = {
      ...transferRecords[recordIndex],
      ...updatedRecordData,
      updatedAt: new Date().toISOString(),
    };

    transferRecords[recordIndex] = updatedRecord;
    writeTransferRecordsData(transferRecords);

    return NextResponse.json(updatedRecord);
  } catch (error) {
    console.error('Error updating transfer record:', error);
    return NextResponse.json({ message: 'Failed to update transfer record' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    let transferRecords = readTransferRecordsData();

    const initialLength = transferRecords.length;
    transferRecords = transferRecords.filter(r => r.id !== id);

    if (transferRecords.length === initialLength) {
      return NextResponse.json({ message: 'Transfer record not found' }, { status: 404 });
    }

    writeTransferRecordsData(transferRecords);

    return NextResponse.json({ message: 'Transfer record deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting transfer record:', error);
    return NextResponse.json({ message: 'Failed to delete transfer record' }, { status: 500 });
  }
}
