import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { MortalityRecord } from '../../../../types/mortality';

const DATA_FILE = path.join(process.cwd(), 'data', 'mortality.json');

function readMortalityData(): MortalityRecord[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

function writeMortalityData(mortality: MortalityRecord[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(mortality, null, 2), 'utf-8');
}

export async function POST(request: Request) {
  try {
    const { ids }: { ids: string[] } = await request.json();
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ message: 'No mortality record IDs provided' }, { status: 400 });
    }

    let mortality = readMortalityData();
    const initialLength = mortality.length;
    
    mortality = mortality.filter(record => !ids.includes(record.id));
    
    const deletedCount = initialLength - mortality.length;
    
    if (deletedCount === 0) {
      return NextResponse.json({ message: 'No mortality records found to delete' }, { status: 404 });
    }

    writeMortalityData(mortality);

    // Dispatch event to sync with shed death list
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('shedDataChanged'));
    }

    return NextResponse.json({ 
      message: `${deletedCount} mortality record(s) deleted successfully`,
      deletedCount 
    }, { status: 200 });
  } catch (error) {
    console.error('Error bulk deleting mortality records:', error);
    return NextResponse.json({ message: 'Failed to delete mortality records' }, { status: 500 });
  }
}
