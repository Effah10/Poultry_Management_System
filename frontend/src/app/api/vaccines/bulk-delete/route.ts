import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Vaccine } from '../../../../types/vaccine';

const DATA_FILE = path.join(process.cwd(), 'data', 'vaccines.json');

function readVaccinesData(): Vaccine[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

function writeVaccinesData(vaccines: Vaccine[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(vaccines, null, 2), 'utf-8');
}

export async function POST(request: Request) {
  try {
    const { ids }: { ids: string[] } = await request.json();
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ message: 'No vaccine IDs provided' }, { status: 400 });
    }

    let vaccines = readVaccinesData();
    const initialLength = vaccines.length;
    
    vaccines = vaccines.filter(vaccine => !ids.includes(vaccine.id));
    
    const deletedCount = initialLength - vaccines.length;
    
    if (deletedCount === 0) {
      return NextResponse.json({ message: 'No vaccines found to delete' }, { status: 404 });
    }

    writeVaccinesData(vaccines);

    return NextResponse.json({ 
      message: `${deletedCount} vaccine(s) deleted successfully`,
      deletedCount 
    }, { status: 200 });
  } catch (error) {
    console.error('Error bulk deleting vaccines:', error);
    return NextResponse.json({ message: 'Failed to delete vaccines' }, { status: 500 });
  }
}
